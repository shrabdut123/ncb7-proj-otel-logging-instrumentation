variable "project" {
  description = "GCP project name"
  default =  "ingka-native-ikealabs-dev"
}
variable "cloud_run_service" {
  type        = string
  description = "Cloud Run Sevice Name"
  default = "ncb7-otel-logging"
}