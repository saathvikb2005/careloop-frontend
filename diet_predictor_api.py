# diet_api.py
import math
import random
import numpy as np
import pandas as pd
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from flasgger import Swagger
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

# -----------------------------
# Config / constants
# -----------------------------
random.seed(42)
np.random.seed(42)

ACTIVITY_LEVELS = ["Sedentary", "Light", "Moderate", "Active"]
DIABETES_CHOICES = ["Yes", "No"]
HYPERTENSION_CHOICES = ["Yes", "No"]
DIET_PLANS = ["Balanced", "Low-Carb", "Low-Fat", "High-Protein", "Keto"]

FOOD_DB = {
    "Balanced": [
        # Grains
        "Brown Rice", "Red Rice", "Millets (Ragi, Jowar, Bajra)", "Quinoa", "Oats",
        "Whole Wheat Chapati", "Barley", "Corn", "Amaranth",

        # Vegetables
        "Spinach", "Broccoli", "Carrots", "Beans", "Cauliflower", "Cabbage",
        "Bottle Gourd", "Ridge Gourd", "Pumpkin", "Tomato", "Onion",
        "Capsicum", "Beetroot", "Cucumber",

        # Fruits
        "Apple", "Orange", "Papaya", "Guava", "Pomegranate",
        "Watermelon", "Muskmelon", "Berries",

        # Proteins
        "Chicken Breast", "Fish", "Eggs", "Paneer", "Tofu",
        "Lentils", "Chickpeas", "Rajma", "Green Gram", "Black Gram",

        # Dairy & Fats
        "Milk", "Curd", "Greek Yogurt", "Ghee", "Olive Oil", "Avocado",

        # Nuts & Seeds
        "Almonds", "Walnuts", "Cashews", "Peanuts",
        "Flax Seeds", "Chia Seeds", "Pumpkin Seeds"
    ],

    "Low-Carb": [
        # Proteins
        "Chicken Breast", "Turkey", "Salmon", "Tuna", "Sardines",
        "Eggs", "Egg Whites", "Lean Beef",

        # Dairy & Fats
        "Cheese", "Paneer", "Greek Yogurt",
        "Butter", "Ghee", "Olive Oil", "Coconut Oil",

        # Vegetables (Low-carb)
        "Spinach", "Kale", "Lettuce", "Zucchini", "Broccoli",
        "Cauliflower", "Cabbage", "Asparagus", "Mushrooms",

        # Nuts & Seeds
        "Almonds", "Walnuts", "Pecans", "Macadamia Nuts",
        "Chia Seeds", "Flax Seeds",

        # Others
        "Avocado", "Olives"
    ],

    "Low-Fat": [
        # Proteins
        "Chicken Breast (Skinless)", "Turkey Breast",
        "White Fish (Cod, Tilapia)", "Prawns",
        "Egg Whites",

        # Vegetarian Proteins
        "Lentils", "Beans", "Chickpeas", "Green Peas", "Soy Chunks",

        # Grains
        "Brown Rice", "Whole Wheat Bread", "Oats", "Dalia",
        "Millets", "Quinoa",

        # Dairy
        "Skim Milk", "Low-Fat Yogurt", "Low-Fat Paneer",

        # Fruits
        "Apple", "Orange", "Papaya", "Pineapple", "Guava",

        # Vegetables
        "Carrots", "Beans", "Bottle Gourd", "Ridge Gourd",
        "Pumpkin", "Spinach", "Tomato"
    ],

    "High-Protein": [
        # Animal Protein
        "Chicken Breast", "Lean Beef", "Turkey", "Fish",
        "Salmon", "Tuna", "Eggs",

        # Dairy
        "Greek Yogurt", "Cottage Cheese", "Paneer",
        "Milk", "Whey Protein",

        # Plant Protein
        "Lentils", "Chickpeas", "Rajma", "Black Beans",
        "Edamame", "Soybeans", "Tofu", "Tempeh",

        # Nuts & Seeds
        "Almonds", "Peanut Butter", "Pumpkin Seeds",
        "Sunflower Seeds", "Chia Seeds"
    ],

    "Keto": [
        # Fats
        "Avocado", "Butter", "Ghee", "Coconut Oil",
        "Olive Oil", "Heavy Cream",

        # Proteins
        "Eggs", "Bacon", "Steak", "Chicken Thighs",
        "Fatty Fish (Salmon, Mackerel)",

        # Dairy
        "Cheese", "Cream Cheese", "Paneer",

        # Vegetables (Keto-safe)
        "Spinach", "Zucchini", "Cauliflower",
        "Broccoli", "Cabbage", "Asparagus",

        # Nuts
        "Macadamia Nuts", "Pecans", "Walnuts"
    ]
}


def get_food_suggestions(diet_plan, diabetes, hypertension):
    """
    Get food suggestions based on diet plan and health conditions.
    """
    base_foods = FOOD_DB.get(diet_plan, [])
    suggestions = list(base_foods) # Copy to avoid modifying original
    
    # Filter/Adjust based on Diabetes (Avoid high sugar/high glycemic index)
    # Note: simplistic rule-based filtering
    if diabetes == "Yes":
        suggestions = [f for f in suggestions if f not in ["Fruits (Apples, Oranges)", "White Rice", "Honey", "Dried Fruit", "Bananas (Rich in Potassium)"]]
        if "Bitter Gourd" not in suggestions: suggestions.append("Bitter Gourd")
        if "Okra" not in suggestions: suggestions.append("Okra")
        if "Fenugreek Seeds" not in suggestions: suggestions.append("Fenugreek Seeds")
    
    # Filter/Adjust based on Hypertension (Low Sodium)
    if hypertension == "Yes":
        suggestions = [f for f in suggestions if f not in ["Bacon", "Cheese", "Canned Soup", "Processed Meats", "Salted Nuts"]]
        if "Bananas (Rich in Potassium)" not in suggestions and diabetes != "Yes": suggestions.append("Bananas (Rich in Potassium)")
        if "Beets" not in suggestions: suggestions.append("Beets")
        if "Garlic" not in suggestions: suggestions.append("Garlic")
        
    # Deduplicate and limit
    return list(set(suggestions))

# -----------------------------
# Helper: deterministic label assignment (rule-based)
# -----------------------------
def assign_diet_plan(age, bmi, activity, diabetes, hypertension, noise_scale=0.25):
    """
    Score each diet plan using interpretable rules and pick the highest score.
    Returns one of DIET_PLANS.
    """
    # Ensure inputs are normalized
    activity = str(activity).strip().capitalize()
    diabetes = "Yes" if str(diabetes).lower() in ("true", "yes", "y", "1") else "No"
    hypertension = "Yes" if str(hypertension).lower() in ("true", "yes", "y", "1") else "No"

    # Base scores
    scores = {plan: 0.0 for plan in DIET_PLANS}

    # Diabetes preference -> Low-Carb / Keto
    if diabetes == "Yes":
        scores["Low-Carb"] += 2.0
        scores["Keto"] += 1.5
        scores["Low-Fat"] += 0.5

    # Hypertension -> Low-Fat (and Balanced)
    if hypertension == "Yes":
        scores["Low-Fat"] += 2.0
        scores["Balanced"] += 0.5

    # Activity
    if activity == "Active":
        scores["High-Protein"] += 2.0
        scores["Balanced"] += 0.5
    elif activity == "Moderate":
        scores["Balanced"] += 1.0
        scores["High-Protein"] += 0.8
    elif activity == "Light":
        scores["Balanced"] += 0.5
    elif activity == "Sedentary":
        scores["Balanced"] += 0.2

    # BMI effects
    if bmi >= 30:  # obese
        scores["Low-Carb"] += 1.5
        scores["Low-Fat"] += 1.0
        scores["Keto"] += 0.6
    elif 25 <= bmi < 30:  # overweight
        scores["Low-Carb"] += 1.0
        scores["Balanced"] += 0.5
    elif 18.5 <= bmi < 25:  # normal
        scores["Balanced"] += 1.0
    else:  # underweight
        scores["High-Protein"] += 2.0

    # Age preferences
    if age >= 60:
        scores["Balanced"] += 1.0
    elif age < 25:
        scores["High-Protein"] += 0.5

    # small random noise so label isn't deterministic identical for identical features always
    for k in scores:
        scores[k] += random.gauss(0, noise_scale)

    # pick highest score
    selected = max(scores.items(), key=lambda x: x[1])[0]
    return selected

# -----------------------------
# Generate synthetic dataset (but meaningful)
# -----------------------------
def generate_dataset(n_rows=5000):
    rows = []
    for _ in range(n_rows):
        age = random.randint(18, 75)
        bmi = round(random.uniform(16, 40), 1)
        activity = random.choice(ACTIVITY_LEVELS)
        diabetes = random.choices(DIABETES_CHOICES, weights=[0.12, 0.88])[0]  # realistic-ish prevalence
        hypertension = random.choices(HYPERTENSION_CHOICES, weights=[0.18, 0.82])[0]
        diet = assign_diet_plan(age, bmi, activity, diabetes, hypertension)
        rows.append({
            "Age": age,
            "BMI": bmi,
            "ActivityLevel": activity,
            "Diabetes": diabetes,
            "Hypertension": hypertension,
            "DietPlan": diet
        })
    return pd.DataFrame(rows)

print("Generating training dataset...")
df = generate_dataset(n_rows=5000)

# -----------------------------
# Encode & train
# -----------------------------
print("Training Random Forest model...")
X = df.drop("DietPlan", axis=1)
y = df["DietPlan"]

le_activity = LabelEncoder().fit(X["ActivityLevel"])
le_diabetes = LabelEncoder().fit(X["Diabetes"])
le_hypertension = LabelEncoder().fit(X["Hypertension"])

X_enc = X.copy()
X_enc["ActivityLevel"] = le_activity.transform(X_enc["ActivityLevel"])
X_enc["Diabetes"] = le_diabetes.transform(X_enc["Diabetes"])
X_enc["Hypertension"] = le_hypertension.transform(X_enc["Hypertension"])

X_train, X_test, y_train, y_test = train_test_split(
    X_enc, y, test_size=0.2, random_state=42, stratify=y
)

model = RandomForestClassifier(n_estimators=200, random_state=42)
model.fit(X_train, y_train)

# Evaluation (console + expose via endpoint)
y_pred = model.predict(X_test)
acc = accuracy_score(y_test, y_pred)
report_dict = classification_report(y_test, y_pred, output_dict=True)

print("Model trained. Test accuracy:", round(acc, 4))
# brief class distribution
print("Class counts (train):")
print(y_train.value_counts().to_dict())

# -----------------------------
# Flask app + Swagger
# -----------------------------
app = Flask(__name__)
CORS(app) # Enable CORS for all routes
swagger = Swagger(app)

def normalize_activity_input(val):
    if val is None:
        return None
    s = str(val).strip().lower()
    for act in ACTIVITY_LEVELS:
        if s == act.lower() or s == act.lower().replace("-", " "):
            return act
    # accept short forms
    if s.startswith("s"):
        return "Sedentary"
    if s.startswith("l"):
        return "Light"
    if s.startswith("m"):
        return "Moderate"
    if s.startswith("a"):
        return "Active"
    return None

def normalize_bool_to_yesno(val):
    if isinstance(val, bool):
        return "Yes" if val else "No"
    s = str(val).strip().lower()
    if s in ("true", "yes", "y", "1"):
        return "Yes"
    if s in ("false", "no", "n", "0"):
        return "No"
    # fallback: treat missing as "No"
    return "No"

@app.route("/")
def root():
    return jsonify({
        "message": "Diet Predictor API",
        "endpoints": {
            "/classes": "Get available diet plan classes",
            "/metrics": "Get model evaluation metrics",
            "/predict": "POST - Get diet prediction",
            "/apidocs": "Swagger API documentation"
        }
    })

@app.route("/classes", methods=["GET"])
def classes():
    """Return available diet plan classes"""
    return jsonify({"diet_plans": DIET_PLANS})

@app.route("/metrics", methods=["GET"])
def metrics():
    """Return model evaluation metrics (accuracy + classification report)"""
    return jsonify({
        "accuracy": acc,
        "classification_report": report_dict
    })

@app.route("/predict", methods=["POST"])
def predict():
    """
    Predict a recommended diet plan
    ---
    parameters:
      - name: body
        in: body
        required: true
        schema:
          type: object
          required:
            - Age
            - BMI
            - ActivityLevel
            - Diabetes
            - Hypertension
          properties:
            Age:
              type: integer
              example: 30
            BMI:
              type: number
              format: float
              example: 24.5
            ActivityLevel:
              type: string
              enum: ["Sedentary", "Light", "Moderate", "Active"]
              example: "Moderate"
            Diabetes:
              type: boolean
              example: false
            Hypertension:
              type: boolean
              example: true
    responses:
      200:
        description: Recommended diet plan and probabilities
        schema:
          type: object
          properties:
            RecommendedDietPlan:
              type: string
              example: "Balanced"
            Probabilities:
              type: object
              example: {"Balanced": 0.42, "Low-Carb": 0.22, "Low-Fat": 0.18, "High-Protein": 0.12, "Keto": 0.06}
            FoodSuggestions:
              type: array
              items:
                type: "string"
              example: ["Brown Rice", "Chicken Breast", "Spinach"]
    """
    data = request.get_json(force=True)

    try:
        age = int(data.get("Age"))
        bmi = float(data.get("BMI"))
    except Exception:
        return jsonify({"error": "Age must be integer and BMI must be numeric."}), 400

    activity_raw = data.get("ActivityLevel")
    activity = normalize_activity_input(activity_raw)
    if activity is None:
        return jsonify({"error": f"ActivityLevel must be one of {ACTIVITY_LEVELS} (case-insensitive). Got: {activity_raw}"}), 400

    diabetes_raw = data.get("Diabetes")
    hypertension_raw = data.get("Hypertension")

    diabetes = normalize_bool_to_yesno(diabetes_raw)
    hypertension = normalize_bool_to_yesno(hypertension_raw)

    # Encode with existing label encoders (they were fit on "Yes"/"No" and ACTIVITY_LEVELS)
    try:
        activity_enc = le_activity.transform([activity])[0]
        diabetes_enc = le_diabetes.transform([diabetes])[0]
        hypertension_enc = le_hypertension.transform([hypertension])[0]
    except Exception as e:
        return jsonify({"error": "Encoding error: " + str(e)}), 400

    input_df = pd.DataFrame([{
        "Age": age,
        "BMI": bmi,
        "ActivityLevel": activity_enc,
        "Diabetes": diabetes_enc,
        "Hypertension": hypertension_enc
    }])

    pred = model.predict(input_df)[0]
    probs = model.predict_proba(input_df)[0]
    prob_map = {cls: float(prob) for cls, prob in zip(model.classes_, probs)}
    
    # Get food suggestions
    suggestions = get_food_suggestions(pred, diabetes, hypertension)

    return jsonify({
        "RecommendedDietPlan": pred,
        "Probabilities": prob_map,
        "FoodSuggestions": suggestions
    })

if __name__ == "__main__":
    print("\n" + "="*60)
    print("🥗 DIET PREDICTOR API - AI-POWERED NUTRITION PLANNING")
    print("="*60)
    print(f"✅ Model trained successfully")
    print(f"📊 Test accuracy: {acc:.4f}")
    print(f"🌐 Server running on: http://127.0.0.1:8485")
    print(f"📚 API Documentation: http://127.0.0.1:8485/apidocs")
    print("="*60 + "\n")
    app.run(debug=True, port=8485, host='127.0.0.1')
