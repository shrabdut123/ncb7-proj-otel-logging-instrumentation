resource "google_logging_metric" "logging_metric" {
  name   = "my-age/metric"
  filter = "resource.type=cloud_run_revision AND resource.labels.service_name = \"ncb7-otel-logging\" AND resource.labels.project_id=${var.project}"
  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    unit        = "1"
    labels {
      key         = "age"
      value_type  = "INT64"
      description = "age of the user"
    }
    display_name = "User age metric"
  }
  label_extractors = {
    "age"  = "EXTRACT(jsonPayload.message)"
  }
}
resource "google_logging_metric" "error_metric" {
  name   = "my-error/metric"
  filter = "resource.type=cloud_run_revision AND resource.labels.service_name = \"ncb7-otel-logging\" AND severity>=ERROR"
  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
  }
}