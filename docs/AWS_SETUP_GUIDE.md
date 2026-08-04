# AWS CloudWatch EC2 Monitoring Setup & Architecture Guide

This document provides step-by-step instructions for configuring AWS IAM roles, installing the CloudWatch Agent for RAM and Disk telemetry, setting up SNS email notifications for alarms, and controlling CloudWatch API costs.

---

## 1. IAM Role & Least Privilege Policy

When deploying on EC2, ECS, or App Runner, attach an **IAM Role** to your backend server rather than hardcoding long-term access keys.

### Step 1: Create IAM Policy
1. Open the **AWS IAM Console** -> **Policies** -> **Create Policy**.
2. Select **JSON** tab and paste the contents of [`docs/iam_policy.json`](file:///c:/Users/hp/Desktop/SST/docs/iam_policy.json).
3. Name the policy `CloudWatchEC2MonitoringPolicy` and click **Create Policy**.

### Key Permissions Explained:
- `cloudwatch:GetMetricData`: Aggregates CPU, Memory, Disk, and Network metrics in batch.
- `ec2:DescribeInstances`: Discovers instances, status, IP addresses, and tags.
- `cloudwatch:PutMetricAlarm`: Programmatically deploys alarms from the dashboard UI.
- `sns:Publish`: Sends email/SMS notifications when alarms cross thresholds.

---

## 2. CloudWatch Agent Setup (Custom Memory & Disk Metrics)

By default, AWS CloudWatch only tracks host-level metrics (CPU, Disk I/O, Network I/O). **RAM and Disk space utilization require the Amazon CloudWatch Agent (`amazon-cloudwatch-agent`) installed inside the EC2 operating system.**

### Installation Steps on Amazon Linux / Ubuntu:

```bash
# 1. Download the Amazon CloudWatch Agent package
# Ubuntu / Debian:
wget https://amazoncloudwatch-agent.s3.amazonaws.com/ubuntu/amd64/latest/amazon-cloudwatch-agent.deb
sudo dpkg -i -E ./amazon-cloudwatch-agent.deb

# Amazon Linux 2 / RHEL / CentOS:
sudo yum install -y amazon-cloudwatch-agent

# 2. Copy the agent configuration
sudo mkdir -p /opt/aws/amazon-cloudwatch-agent/etc/
# Upload docs/amazon-cloudwatch-agent.json to /opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json

# 3. Start the CloudWatch Agent
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
    -a fetch-config \
    -m ec2 \
    -c file:/opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json \
    -s
```

Verify metrics in the CloudWatch console under the `CWAgent` namespace (`mem_used_percent` and `disk_used_percent`).

---

## 3. SNS Topic Setup for Email/SMS Alerting

1. Go to **AWS SNS Console** -> **Topics** -> **Create Topic**.
2. Type: **Standard**.
3. Name: `CloudWatch-EC2-Alerts`.
4. Click **Create Topic**. Note the generated **Topic ARN**: `arn:aws:sns:us-east-1:ACCOUNT_ID:CloudWatch-EC2-Alerts`.
5. Under the **Subscriptions** tab, click **Create Subscription**:
   - Protocol: **Email**
   - Endpoint: `your-team-alerts@example.com`
6. Check your inbox and click **Confirm Subscription**.
7. Set `AWS_SNS_TOPIC_ARN` in your server `.env` or paste the ARN when creating alarms in the dashboard UI.

---

## 4. Cost Optimization & CloudWatch Pricing Awareness

CloudWatch API calls and custom metrics incur charges. Keep costs low using these practices:

1. **Batching Metric Queries**: Our backend uses `GetMetricData` (batch API) instead of multiple `GetMetricStatistics` calls, retrieving CPU, Memory, Disk, and Network in a single request.
2. **Backend TTL Caching**: Metric results are cached in memory for 60 seconds (`METRIC_CACHE_TTL_SECONDS`). Polling the dashboard UI will hit the backend cache without making extra requests to AWS.
3. **Custom Metrics Cost**: Each metric collected by CloudWatch Agent costs ~$0.30/metric/month. `mem_used_percent` and `disk_used_percent` for 10 instances = ~$6/month.
4. **Alarm Evaluation Period**: 5-minute evaluation periods (`period=300`) are included in standard monitoring tier limits.
