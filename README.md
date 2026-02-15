# TransportFlow - Transport Billing Management System

A complete production-ready Transport Billing Web Application for trip-based billing with automatic rent calculation, invoice generation, and S3 storage integration.

## Features

### Core Features
- ✅ JWT Authentication (Admin & Operator roles)
- ✅ Company Settings Configuration
- ✅ Route & Rate Master Management
- ✅ Vehicle Master Management
- ✅ Trip Entry with Autocomplete
- ✅ Automatic Rent Calculation
- ✅ Invoice Generation (Regular + Dispatch)
- ✅ Excel Export
- ✅ PDF Generation
- ✅ S3 Bucket Integration (Optional)

### Key Highlights
- **Automatic Rent Calculation**: Based on route, weight, and trip type
- **Custom Weight Slabs**: Add any weight slab (not limited to 2T, 5T, 10T)
- **Smart Invoice Pagination**: 15 rows per page, Dispatch always starts on new page
- **Professional Invoice Format**: Traditional transport billing layout
- **S3 Integration**: Automatically save invoices to AWS S3 bucket
- **Role-Based Access**: Admin and Operator with different permissions

## Default Credentials

### Admin Account
- **Username**: `admin`
- **Password**: `Admin@123`

### Operator Account
- **Username**: `operator`
- **Password**: `Operator@123`

## S3 Integration Setup

### Step 1: Create AWS S3 Bucket
1. Log in to AWS Console → S3
2. Create bucket with unique name
3. Select your region
4. Keep public access blocked

### Step 2: Create IAM User
1. AWS Console → IAM → Users → Add users
2. Enable programmatic access
3. Attach `AmazonS3FullAccess` policy
4. Save Access Key ID and Secret Access Key

### Step 3: Configure Application
Update `/app/backend/.env`:
```env
AWS_ACCESS_KEY_ID="your-access-key-id"
AWS_SECRET_ACCESS_KEY="your-secret-access-key"
AWS_S3_BUCKET_NAME="your-bucket-name"
AWS_REGION="us-east-1"
```

### Step 4: Restart Backend
```bash
sudo supervisorctl restart backend
```

## Usage Guide

### Initial Setup
1. Login with admin credentials
2. Configure Company Settings
3. Add Routes (From → To)
4. Configure Rate Master with custom weight slabs
5. Add Vehicles

### Daily Operations
1. Create trips with auto-rent calculation
2. Generate invoices (Regular + Dispatch combined)
3. Download as PDF/Excel or view on S3

## Invoice Format
- Traditional transport billing layout
- 15 rows per page
- Dispatch section starts on new page
- Professional header with company details
- Grand total on final page

## Tech Stack
- **Backend**: FastAPI, MongoDB, ReportLab, Boto3
- **Frontend**: React 19, Tailwind CSS, Shadcn UI

## Troubleshooting

### S3 Upload Issues
- Verify AWS credentials in `.env`
- Check IAM permissions
- Review backend logs: `tail -f /var/log/supervisor/backend.err.log`

### Service Restart
```bash
sudo supervisorctl restart backend frontend
```

---

Software by BML Technology
