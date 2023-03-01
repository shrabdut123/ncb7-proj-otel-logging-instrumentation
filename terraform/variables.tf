variable "project" {
  description = "GCP project name"
  default =  "ingka-native-ikealabs-dev"
}
variable "cloud_run_service" {
  type        = string
  description = "Cloud Run Sevice Name"
  default = "ncb7-otel-logging"
}
variable "region" {
  description = "GCP region name"
  default =  "europe-north1"
}
variable "zone" {
  description = "GCP zone name"
  default =  "europe-north1-c"
}