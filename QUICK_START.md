# QUICK START CHECKLIST ✅

## Step-by-Step Setup

### Step 1: Create Database
- [ ] Open phpMyAdmin: http://localhost/phpmyadmin
- [ ] Create new database named `simrs_db`
- [ ] Import `db_setup.sql` file
- [ ] Verify tables created: users, pasien, audit_logs

### Step 2: Configure Database Connection
- [ ] Edit `config.php`
- [ ] Update `DB_HOST`, `DB_USER`, `DB_PASS` with your MySQL credentials
- [ ] Verify `DB_NAME` is set to `simrs_db`

### Step 3: Start Web Server
**Option A - PHP Built-in Server:**
```bash
cd "c:\Users\TASSA\Downloads\APRIL KULIAH\app website capstone"
php -S localhost:8000
```

**Option B - XAMPP/WAMP:**
- Copy project to `htdocs` folder
- Start MySQL and Apache services

### Step 4: Access Application
- [ ] Open http://localhost:8000/index.html (or your web server address)
- [ ] You should see login page

### Step 5: Test Login
- [ ] Username: `admin`
- [ ] Password: `admin123`
- [ ] Click "Masuk ke Sistem" (Enter System)

### Step 6: Test Features
- [ ] **Modul 1:** Register a new patient
- [ ] **Modul 2:** Fill SOAP form for patient
- [ ] **Modul 3:** Add ICD-10 diagnosis codes
- [ ] **Modul 4:** Check patient tracking
- [ ] **Modul 5:** View statistics dashboard
- [ ] **Modul 6:** View audit trail logs

---

## Files Changed

### NEW FILES Created:
1. ✅ `config.php` - Database configuration
2. ✅ `db_setup.sql` - Database schema
3. ✅ `api/login.php` - User login API
4. ✅ `api/signup.php` - User registration API
5. ✅ `api/logout.php` - User logout API
6. ✅ `api/check_auth.php` - Check authentication status
7. ✅ `api/get_pasien.php` - Fetch patient data
8. ✅ `api/create_pasien.php` - Create new patient
9. ✅ `api/update_pasien.php` - Update patient data
10. ✅ `api/delete_pasien.php` - Delete patient
11. ✅ `api/audit_logs.php` - Manage audit logs
12. ✅ `README_DATABASE_SETUP.md` - Setup guide

### UPDATED FILES:
1. ✅ `app.js` - Changed from localStorage to MySQL API calls

---

## Database Credentials

| Setting | Value |
|---------|-------|
| Database Host | localhost |
| Database Name | simrs_db |
| Database User | root |
| Database Password | (leave empty or your password) |
| Default Admin Username | admin |
| Default Admin Password | admin123 |

---

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Cannot connect to database | Check if MySQL is running, verify credentials in config.php |
| Tables not found | Import db_setup.sql using phpMyAdmin |
| Login not working | Check default credentials, clear browser cache |
| Data not saving | Check api/ folder permissions, verify database connection |
| PHP error about mysqli | Ensure PHP has MySQLi extension enabled |

---

## API Endpoints

All data communication uses these PHP APIs:

- **GET** `api/get_pasien.php` → Retrieve patient data
- **POST** `api/create_pasien.php` → Create new patient
- **PUT** `api/update_pasien.php` → Update patient record
- **DELETE** `api/delete_pasien.php` → Delete patient
- **POST** `api/login.php` → User login
- **POST** `api/signup.php` → User registration
- **POST** `api/logout.php` → User logout
- **GET** `api/check_auth.php` → Verify session
- **GET/POST** `api/audit_logs.php` → Audit trail

---

## Next Steps

After setup is complete:
1. Change default admin password
2. Create additional user accounts as needed
3. Start entering patient data
4. Configure clinic-specific settings
5. Set up regular database backups

---

**Status: ✅ ALL FILES SUCCESSFULLY CONVERTED TO MYSQL DATABASE**

Your website is now fully connected to a MySQL database with phpMyAdmin support!

## C:\xampp\php\php.exe -S localhost:8000
## http://localhost:8000/index.html
## cd "C:\xampp\htdocs\app website capstone"
## C:\xampp\php\php.exe -S localhost:8000
