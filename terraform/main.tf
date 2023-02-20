terraform {
  required_providers {
    google = {
      source = "hashicorp/google"
    }
  }
}
provider "google" {
  region  = "us-central1"
  zone    = "us-central1-c"
}
resource "google_cloud_run_service" "default" {
  name     = "ncb7-logging-otel"
  location = "us-central1"
  project = "ingka-native-ikealabs-dev"

  template {
    spec {
      containers {
        image = "gcr.io/ingka-native-ikealabs-dev/shdut3/nodejs1:v12.0"
      }
    }
  }
  traffic {
    percent         = 100
    latest_revision = true
  }
}

resource "google_cloud_run_service_iam_binding" "default" {
  location = google_cloud_run_service.default.location
  service  = google_cloud_run_service.default.name
  project = google_cloud_run_service.default.project
  role     = "roles/run.invoker"
  members = [
    "allUsers"
  ]
}

