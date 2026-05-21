# Infrastructure & Deployment Plan: Kubernetes & GitOps

This plan outlines the production-grade deployment strategy for Urpave Abroad using modern cloud-native standards.

## 1. Kubernetes Orchestration
- **Distribution**: Local (K3s/Talos) or Managed Cloud (EKS/GKE).
- **Network Interface (CNI)**: **Cilium** for high-performance networking and advanced security policies.
- **Autoscaling**: **Karpenter** (for AWS) or Cluster Autoscaler to dynamically provision nodes based on demand.

## 2. Infrastructure as Code (IaC) & GitOps
- **Terraform**: Used to provision base infrastructure (Namespaces, IAM Roles, S3 Buckets, Managed DBs).
- **ArgoCD**: Implements the **GitOps App of Apps pattern**. The cluster state is defined in Git and automatically synchronized.
- **Ansible**: Handles low-level OS configuration and Kafka cluster management via the **Strimzi** operator.

## 3. Connectivity & Security
- **Service Mesh**: **Istio** or **Linkerd** for mTLS, traffic splitting, and circuit breakers.
- **Ingress Controller**: **Nginx** or **HAProxy** paired with **Keepalived** for High Availability.
- **Secrets Management**: Sealed Secrets or External Secrets Operator (integrating with AWS Secrets Manager).

## 4. CI/CD Pipeline
1. **Source**: Developer pushes code to GitHub.
2. **Build**: GitHub Actions triggers a build using **Kaniko** (daemonless image building).
3. **Registry**: Image pushed to a private local or cloud registry.
4. **Deploy**: ArgoCD detects the new image version in the Helm chart and updates the cluster.

## 5. Resilience
- **Circuit Breaker**: Implemented at the Gateway and Service Mesh level to prevent cascading failures.
- **Retries**: Configured with exponential backoff for inter-service communication.
- **Load Testing**: Automated **Locust** scripts run in CI to validate performance under stress.

## 6. Packaging
Every microservice has a standard **Helm Chart** containing:
- Deployment (with HPA)
- Service (ClusterIP)
- Ingress rules
- ConfigMaps and Secret references
