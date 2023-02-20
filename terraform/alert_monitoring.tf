resource "google_monitoring_alert_policy" "error_alert_policy" {
  display_name = "My Error Alert Policy"
  combiner     = "OR"
  conditions {
    display_name = "Cloud Run Revision - logging/user/my-error/metric"
    condition_threshold {
      filter     = "resource.type = \"cloud_run_revision\" AND resource.labels.project_id = \"ingka-native-ikealabs-dev\" AND metric.type = \"logging.googleapis.com/user/my-error/metric\""
      duration   = "60s"
      comparison = "COMPARISON_GT"
      aggregations {
        alignment_period   = "60s"
        per_series_aligner = "ALIGN_RATE"
      }
    }
  }
}
resource "google_monitoring_alert_policy" "alert_policy" {
  display_name = "My rps Alert Policy"
  combiner     = "OR"
  conditions {
    display_name = "test condition"
    condition_threshold {
      filter     = "metric.type=\"run.googleapis.com/request_count\" AND resource.type=\"cloud_run_revision\""
      duration   = "60s"
      comparison = "COMPARISON_GT"
      aggregations {
        alignment_period   = "60s"
        per_series_aligner = "ALIGN_RATE"
      }
    }
  }

  user_labels = {
    foo = "bar"
  }
}