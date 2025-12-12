# Hospital Management System

Hệ thống quản lý bệnh án trên Kubernetes với Node.js backend và MySQL database.

## Yêu cầu chức năng

### 1. Quản lý người dùng & phân quyền
- Đăng ký/Đăng nhập với xác thực
- Phân quyền theo role (Admin, Doctor, Nurse, Receptionist)
- Quản lý profile người dùng
- Reset mật khẩu

### 2. Quản lý dữ liệu nghiệp vụ
- CRUD operations cho bệnh nhân và bệnh án
- Tìm kiếm và lọc dữ liệu
- Import/Export dữ liệu (CSV)

### 3. Báo cáo & thống kê
- Dashboard với KPI
- Báo cáo định kỳ
- Xuất báo cáo

## Cấu trúc dự án

```
├── backend/          # Node.js API server
├── frontend/         # Static HTML/CSS/JS client
├── database/         # MySQL init scripts
└── k8s/             # Kubernetes manifests
```

## Chạy local

### Cách 1: Sử dụng Docker Compose (Khuyến nghị)

```bash
docker-compose up --build
```

- Backend: http://localhost:3000
- Frontend: http://localhost:8080
- MySQL: localhost:3306

### Cách 2: Chạy thủ công

#### Điều kiện tiên quyết
- Node.js 18+
- MySQL 8.0+

#### 1. Cài đặt dependencies

```bash
# Backend
cd backend
npm install
```

#### 2. Thiết lập database

```bash
# Tạo database MySQL local
mysql -u root -p < database/init.sql
```

Hoặc sử dụng Docker:

```bash
docker run --name mysql-hospital -e MYSQL_ROOT_PASSWORD=password -e MYSQL_DATABASE=hospital_db -p 3306:3306 -d mysql:8.0
docker exec -i mysql-hospital mysql -uroot -ppassword hospital_db < database/init.sql
```

#### 3. Chạy backend

```bash
cd backend
npm run dev
```

#### 4. Chạy frontend

Mở `frontend/public/index.html` trong browser hoặc:

```bash
cd frontend/public
npx serve  # hoặc python -m http.server 8080
```

### 5. Đăng nhập

Sử dụng tài khoản mẫu từ init.sql:
- Username: admin
- Password: admin123

## Chạy trên Kubernetes

### 1. Build images

```bash
# Backend
cd backend
docker build -t hospital-backend:latest .

# Frontend
cd frontend
docker build -t hospital-frontend:latest .
```

### 2. Deploy to Kubernetes

```bash
cd k8s
kubectl apply -f mysql-secret.yaml
kubectl apply -f mysql-pv.yaml
kubectl apply -f mysql-deployment.yaml
kubectl apply -f backend-deployment.yaml
kubectl apply -f frontend-deployment.yaml
kubectl apply -f ingress.yaml
```

### 3. Truy cập

Thêm vào /etc/hosts:
```
127.0.0.1 hospital.local
```

Truy cập: http://hospital.local

## API Endpoints

### Auth
- POST /api/auth/login
- POST /api/auth/register
- GET /api/auth/profile
- PUT /api/auth/profile
- POST /api/auth/reset-password

### Patients
- GET /api/patients
- GET /api/patients/:id
- POST /api/patients
- PUT /api/patients/:id
- DELETE /api/patients/:id

### Medical Records
- GET /api/medical-records
- GET /api/medical-records/:id
- POST /api/medical-records
- PUT /api/medical-records/:id
- DELETE /api/medical-records/:id

### Reports
- GET /api/reports/dashboard
- GET /api/reports/patients
- GET /api/reports/medical-records
- GET /api/reports/export/:type

## Bảo mật

- JWT authentication
- Role-based access control
- Password hashing với bcrypt
- CORS enabled

## Phát triển thêm

- Thêm validation cho API
- Implement frontend đầy đủ cho medical records
- Thêm charts cho dashboard
- Email verification
- File upload cho documents

## 🎨 Frontend React Hoàn chỉnh

### Cấu trúc Components
```
frontend/src/
├── components/
│   ├── Login.jsx          # Đăng nhập với JWT
│   ├── Dashboard.jsx      # KPI dashboard
│   ├── Patients.jsx       # CRUD bệnh nhân
│   ├── MedicalRecords.jsx # CRUD bệnh án
│   ├── Reports.jsx        # Export báo cáo
│   ├── Layout.jsx         # Navigation
│   └── ProtectedRoute.jsx # Route protection
├── context/
│   └── AuthContext.jsx    # Authentication state
├── services/
│   └── api.js            # Axios API client
└── App.jsx               # React Router setup
```

### Tính năng đã implement
- ✅ Authentication với JWT
- ✅ Protected routes
- ✅ CRUD operations
- ✅ Search & filter
- ✅ Modal forms
- ✅ Export CSV
- ✅ Responsive UI với Tailwind
- ✅ Error handling
- ✅ Loading states

### Chạy Frontend
```bash
cd frontend
npm install
npm run dev
# Truy cập: http://localhost:5173
```