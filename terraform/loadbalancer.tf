module "lb-http" {
  source  = "GoogleCloudPlatform/lb-http/google//modules/serverless_negs"
  version = "~> 6.3"
  name    = "${var.cloud_run_service}-lb"
  project = var.project
  security_policy = format("https://www.googleapis.com/compute/beta/projects/%s/global/securityPolicies/%s", var.project, google_compute_security_policy.lb_akamai_security_policy.name)

  https_redirect                  = true
  labels                          = { "cloudrun-neg-service" = data.google_cloud_run_service.cloud_run_service.name }

  backends = {
    default = {
      description = null
      port  = 8080
      groups = [
        {
          group = google_compute_region_network_endpoint_group.serverless_neg.id
        }
      ]
      enable_cdn              = false
      security_policy         = null
      custom_request_headers  = null
      custom_response_headers = null

      iap_config = {
        enable               = false
        oauth2_client_id     = ""
        oauth2_client_secret = ""
      }
      log_config = {
        enable      = false
        sample_rate = null
      }
    }
  }
}

resource "google_compute_region_network_endpoint_group" "serverless_neg" {
  name                  = "serverless-neg-ncb7-tf"
  network_endpoint_type = "SERVERLESS"
  region                = "europe-north1"
  project  = var.project
  cloud_run {
    service = data.google_cloud_run_service.cloud_run_service.name
  }
}

data "google_cloud_run_service" "cloud_run_service" {
  name     = var.cloud_run_service
  location = "europe-north1"
  project  = var.project
}

# Security
resource "google_compute_security_policy" "lb_akamai_security_policy" {
  name        = "lb-akamai-policy"
  description = "Allow traffic only from Akamai and GCP InterConnect"
  type        = "CLOUD_ARMOR"
  project = var.project


  dynamic "rule" {
    for_each = {
      for idx, developer_name in keys(local.developer_ips) :
      idx=>{
        name = developer_name
        id = idx
        cidr = local.developer_ips[developer_name]
      }

    }

    content {
      action      = "allow"
      description = "Developer access ${rule.value.name}"
      priority    = "${rule.value.id + 3000}"
      match {
        versioned_expr = "SRC_IPS_V1"
        config {
          src_ip_ranges = [
            rule.value.cidr
          ]
        }
      }
    }
  }

  # by default we deny all traffic
  rule {
    action   = "deny(403)"
    priority = "2147483647"
    match {
      versioned_expr = "SRC_IPS_V1"
      config {
        src_ip_ranges = ["*"]
      }
    }
    description = "Default deny all traffic rule"
  }


}
locals {
 	developer_ips = {
 	 "sd ip" : "83.249.141.173/32",
	}
 }

output "load-balancer-ip" {
  value = module.lb-http.external_ip
}


