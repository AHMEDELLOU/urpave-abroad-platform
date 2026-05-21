# System Core & Traffic Deployment Guide

This guide covers the deployment of Istio, HAProxy/Keepalived, and the Rate Limiting service.

## 1. Prerequisites
- Kubernetes cluster (k3s, minikube, or EKS/GKE)
- Helm installed
- kubectl configured

## 2. Deploy Istio Service Mesh
```bash
# Add Istio Helm repository
helm repo add istio https://istio-release.storage.googleapis.com/charts
helm repo update

# Install Istio Base
helm install istio-base istio/base -n istio-system --create-namespace

# Install Istiod (Control Plane)
helm install istiod istio/istiod -n istio-system --wait

# Deploy Traffic Policies (Circuit Breakers & Retries)
kubectl apply -f ./istio/traffic-management.yaml
```

## 3. Deploy Rate Limiting System
```bash
# Deploy Redis and Ratelimit Service
kubectl apply -f ./ratelimit/ratelimit-deploy.yaml

# Create ConfigMap from the ratelimit-config.yaml
kubectl create configmap ratelimit-config --from-file=config.yaml=./ratelimit/ratelimit-config.yaml -n istio-system

# Restart service to pick up config
kubectl rollout restart deployment ratelimit-service -n istio-system
```

## 4. Setup External Gateway (HAProxy + Keepalived)
*Note: These are usually installed on the host OS of your gateway nodes.*

```bash
# Install packages
sudo apt-get update && sudo apt-get install -y haproxy keepalived

# Copy configurations
sudo cp ./gateway/haproxy.cfg /etc/haproxy/haproxy.cfg
sudo cp ./gateway/keepalived.conf /etc/keepalived/keepalived.conf

# Restart services
sudo systemctl restart haproxy
sudo systemctl restart keepalived
```

## 5. Verification
- **Traffic Mesh**: Use `istioctl analyze` to verify the mesh state.
- **Failover**: Shutdown one HAProxy node and verify the VIP `192.168.1.100` remains reachable.
- **Rate Limit**: Test using `curl -H "X-API-KEY: test" http://192.168.1.100/api/v1/...` and verify 429 after exceeding limits.
