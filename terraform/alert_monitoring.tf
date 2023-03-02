resource "google_monitoring_alert_policy" "error_alert_policy_2" {
  project = "ingka-native-ikealabs-dev"
  display_name= "error alert"
  conditions {
      display_name= "Cloud Run Revision - logging/user/my-error/metric"
      condition_threshold {
        aggregations {
            alignment_period= "60s"
            per_series_aligner= "ALIGN_COUNT"
          }
        comparison= "COMPARISON_GT"
        duration= "0s"
        filter= "resource.type = \"cloud_run_revision\" AND resource.labels.service_name = \"ncb7-otel-logging\" AND metric.type = \"logging.googleapis.com/user/my-error/metric\""
        threshold_value= 5
        trigger {
          count= 3
        }
      }
    }
  alert_strategy {
    auto_close= "604800s"
  }
  combiner= "OR"
  enabled= true
  notification_channels= []
}

resource "google_monitoring_alert_policy" "error_alert_policy_3" {
  project = "ingka-native-ikealabs-dev"
  display_name= "combined-alert-TF"
  conditions {
      display_name= "Cloud Run Revision - Request Count"
      condition_threshold {
        aggregations {
            alignment_period= "60s"
            per_series_aligner= "ALIGN_COUNT"
          }
        comparison= "COMPARISON_GT"
        duration= "0s"
        filter= "resource.type = \"cloud_run_revision\" AND resource.labels.service_name = \"ncb7-otel-logging\" AND metric.type = \"run.googleapis.com/request_count\""
        threshold_value= 10
        trigger {
          count= 3
        }
      }
    }
  conditions {
      display_name= "Cloud Run Revision - logging/user/my-error/metric"
      condition_threshold{
        aggregations {
            alignment_period= "60s"
            per_series_aligner= "ALIGN_COUNT"
          }
        comparison= "COMPARISON_GT"
        duration= "0s"
        filter= "resource.type = \"cloud_run_revision\" AND resource.labels.service_name = \"ncb7-otel-logging\" AND metric.type = \"logging.googleapis.com/user/my-error/metric\""
        threshold_value=5
        trigger {
          count= 3
        }
      }
    }
  alert_strategy {
    auto_close= "604800s"
  }
  combiner= "AND_WITH_MATCHING_RESOURCE"
  enabled= true
  notification_channels= []
}

resource "google_monitoring_alert_policy" "metric_absence_alert" {
  project = "ingka-native-ikealabs-dev"
  display_name= "metric absence alert"
  conditions {
      display_name= "Cloud Run Revision - Request Count"
      condition_absent {
        aggregations {
            alignment_period= "300s"
            per_series_aligner= "ALIGN_COUNT"
          }
        
        duration= "300s"
        filter= "resource.type = \"cloud_run_revision\" AND resource.labels.service_name = \"ncb7-otel-logging\" AND metric.type = \"run.googleapis.com/request_count\""
        trigger {
          count= 1
        }
      }
    }
  
  alert_strategy {
    auto_close= "604800s"
  }
  combiner= "OR"
  enabled= true
  notification_channels= []
}