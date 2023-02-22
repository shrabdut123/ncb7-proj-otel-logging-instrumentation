terraform {
  required_providers {
    google = {
      source = "hashicorp/google"
    }
  }
}
provider "google" {
  region  = "europe-north1"
  zone    = "europe-north1-c"
}