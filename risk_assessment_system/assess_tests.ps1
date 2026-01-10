$base = 'http://127.0.0.1:8000/assess-risk?create_alert=false'

$tests = @(
@'
{"patient":{"patient_id":"P001","age":45,"diabetes":false,"hypertension":false,"heart_disease":false,"respiratory_disease":false},"vitals":[{"timestamp":"2026-01-10T08:00:00","sbp":120,"dbp":80,"hr":75,"spo2":98,"sugar":100}]}
'@,
@'
{"vitals":[{"timestamp":"2026-01-10T08:00:00","sbp":120,"dbp":80,"hr":75,"spo2":98,"sugar":100}]}
'@,
@'
{"patient":{"age":45,"diabetes":false,"hypertension":false,"heart_disease":false,"respiratory_disease":false},"vitals":[{"timestamp":"2026-01-10T08:00:00","sbp":120,"dbp":80,"hr":75,"spo2":98,"sugar":100}]}
'@,
@'
{"patient":{"patient_id":"P001","age":45,"diabetes":false,"hypertension":false,"heart_disease":false,"respiratory_disease":false},"vitals":[]}
'@,
@'
{"patient":{"patient_id":"P001","age":45,"diabetes":false,"hypertension":false,"heart_disease":false,"respiratory_disease":false},"vitals":[{"timestamp":"not-a-date","sbp":120,"dbp":80,"hr":75,"spo2":98,"sugar":100}]}
'@,
@'
{"patient":{"patient_id":"P001","age":45,"diabetes":false,"hypertension":false,"heart_disease":false,"respiratory_disease":false},"vitals":[{"timestamp":"2026-01-10T08:00:00","sbp":30,"dbp":20,"hr":75,"spo2":98,"sugar":100}]}
'@,
@'
{"patient":{"patient_id":"P001","age":45,"diabetes":false,"hypertension":false,"heart_disease":false,"respiratory_disease":false},"vitals":[{"timestamp":"2026-01-10T08:00:00","sbp":"one-twenty","dbp":80,"hr":75,"spo2":98,"sugar":100}]}
'@
)

$i = 0
foreach ($t in $tests) {
    $i++
    Write-Output "== Test $i =="
    Write-Output "Payload: $t"
    try {
        $resp = Invoke-RestMethod -Uri $base -Method Post -Body $t -ContentType 'application/json'
        Write-Output "SUCCESS: "
        Write-Output ($resp | ConvertTo-Json -Depth 5)
    } catch {
        $err = $_.Exception.Response
        if ($err -ne $null) {
            $sr = New-Object System.IO.StreamReader($err.GetResponseStream())
            $body = $sr.ReadToEnd()
            $status = $err.StatusCode.value__
            Write-Output "ERROR STATUS: $status"
            Write-Output "ERROR BODY: $body"
        } else {
            Write-Output "NO_RESPONSE: $_.Exception.Message"
        }
    }
    Write-Output "`n"
}
