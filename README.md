# ☁️ Cloud Resource Monitoring Dashboard (AWS CloudWatch & EC2)

A production-ready, full-stack **Cloud Resource Monitoring Dashboard** for AWS EC2 instances and CloudWatch metrics. It provides real-time telemetry visualization, customizable alarm thresholds, SNS notifications, and cost-optimized caching.

![AWS CloudWatch Monitoring](https://img.shields.io/badge/AWS-CloudWatch%20%26%20EC2-orange?style=for-the-badge&logo=amazon-aws)
![TypeScript](https://img.shields.io/badge/TypeScript-Fullstack-blue?style=for-the-badge&logo=typescript)
![React](https://img.shields.io/badge/React-Vite%20%2B%20Recharts-61DAFB?style=for-the-badge&logo=react)

---

## 🌟 Key Features

- **EC2 Instance Discovery**: Automatically retrieves all EC2 instances, tags, instance types, private/public IP addresses, and state status (Running, Stopped).
- **Multi-Metric Telemetry**:
  - `CPUUtilization` (Native AWS/EC2)
  - `mem_used_percent` (Custom metric via CloudWatch Agent)
  - `disk_used_percent` (Custom metric via CloudWatch Agent)
  - `NetworkIn` & `NetworkOut` bandwidth
- **Interactive Time-Series Charts**: Recharts visualizations supporting `1h`, `6h`, `24h`, and `7d` history windows.
- **Programmatic CloudWatch Alarms**: Create, deploy, and delete alarms directly from the UI with configurable evaluation periods and SNS topic ARNs.
- **In-App Alert Log & Acknowledgment**: Tracks triggered alarm logs with single-click acknowledgment/muting.
- **Cost Shield & API Rate Limiter**: Built-in TTL caching layer prevents API throttling and minimizes AWS CloudWatch request billing.
- **Dual Execution Mode**:
  - **Live AWS Mode**: Connects directly via `@aws-sdk/client-cloudwatch` and `@aws-sdk/client-ec2`.
  - **Mock / Demo Mode**: Instant out-of-the-box local preview with realistic metric simulations when AWS credentials are not configured.

---

## 🚀 Quick Start (Local Run)

### Prerequisites
- **Node.js**: v18.x or v20.x
- **npm** or **yarn**

### 1. Install & Start Backend (Express API)

```bash
cd server
npm install
cp .env.example .env

# Run development server (Port 5000)
npm run dev
```

### 2. Install & Start Frontend (React + Vite)

In a separate terminal window:

```bash
cd client
npm install

# Run Vite dev server (Port 5173)
npm run dev
```

Open your browser at **`http://localhost:5173`** to access the dashboard!

---

## ⚙️ Environment Variables (`server/.env`)

```env
PORT=5000
USE_MOCK_DATA=true # Set to false to enable live AWS SDK calls

# AWS Credentials (Required if USE_MOCK_DATA=false)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key

# SNS Topic for Alarms
AWS_SNS_TOPIC_ARN=arn:aws:sns:us-east-1:123456789012:CloudWatch-EC2-Alerts

# Cache & JWT Configuration
JWT_SECRET=super_secret_jwt_key_2026
METRIC_CACHE_TTL_SECONDS=60
```

---

## 🔌 API Endpoints Reference

| Method | Endpoint | Description | Auth Role |
|---|---|---|---|
| `POST` | `/api/auth/login` | Returns JWT token for Admin/Viewer demo users | Public |
| `GET` | `/api/summary` | Cluster statistics, average CPU/Memory, alarm counts | Viewer / Admin |
| `GET` | `/api/instances` | List EC2 instances with state, tags, and metrics | Viewer / Admin |
| `GET` | `/api/instances/:id/metrics` | Time-series data points for CPU, Memory, Disk, Net (`range=1h\|6h\|24h\|7d`) | Viewer / Admin |
| `GET` | `/api/alarms` | List CloudWatch alarms and current trigger states | Viewer / Admin |
| `POST` | `/api/alarms` | Create / update a CloudWatch metric alarm | Admin |
| `DELETE`| `/api/alarms/:id` | Remove a CloudWatch alarm | Admin |
| `GET` | `/api/alerts/history` | Fetch in-app alert log entries | Viewer / Admin |
| `POST` | `/api/alarms/:id/acknowledge` | Mark an in-app alert as acknowledged | Viewer / Admin |

---

## 📁 Repository Structure

```
├── client/                     # React + Vite TypeScript Frontend
│   ├── src/
│   │   ├── components/         # Dashboard UI components & Recharts
│   │   ├── services/           # API fetch client & Auth
│   │   ├── types/              # TypeScript definitions
│   │   ├── App.tsx             # Root Application Dashboard
│   │   └── index.css           # Glassmorphic dark design system
│   ├── package.json
│   └── vite.config.ts
├── server/                     # Express TypeScript Backend API
│   ├── src/
│   │   ├── config/             # AWS SDK v3 Client configuration
│   │   ├── middleware/         # JWT Auth & Role Authorization
│   │   ├── routes/             # Express API routes
│   │   ├── services/           # AWS SDK, Mock generator, TTL Cache
│   │   └── index.ts            # Server entrypoint
│   ├── package.json
│   └── tsconfig.json
├── docs/                       # Setup documentation & AWS templates
│   ├── iam_policy.json         # Least-privilege IAM Policy
│   ├── amazon-cloudwatch-agent.json # CloudWatch Agent RAM/Disk config
│   └── AWS_SETUP_GUIDE.md      # IAM, Agent, SNS & Cost guide
└── README.md
```

---

## 📜 Documentation Guides

- [`docs/AWS_SETUP_GUIDE.md`](file:///c:/Users/hp/Desktop/SST/docs/AWS_SETUP_GUIDE.md): Step-by-step AWS configuration for IAM, CloudWatch Agent, and SNS email alerts.
- [`docs/iam_policy.json`](file:///c:/Users/hp/Desktop/SST/docs/iam_policy.json): Read-only & alarm management JSON policy.
- [`docs/amazon-cloudwatch-agent.json`](file:///c:/Users/hp/Desktop/SST/docs/amazon-cloudwatch-agent.json): EC2 agent configuration file.
