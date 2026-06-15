# SYMPHONY SIMRS v2.0 - Setup Guide

## Database Connection Setup

Your website has been successfully converted to use **MySQL Database with phpMyAdmin**! Follow these steps to get everything working:

---

## 1. Create Database and Tables

### Option A: Using phpMyAdmin (Recommended)

1. Open phpMyAdmin at `http://localhost/phpmyadmin`
2. Click "New" to create a new database
3. Enter database name: `simrs_db`
4. Click "Create"
5. Select the `simrs_db` database
6. Click on "Import" tab
7. Upload the file `db_setup.sql` from your project folder
8. Click "Go" to import all tables and sample data

### Option B: Using MySQL Command Line

```bash
mysql -u root -p < db_setup.sql
```

---

## 2. Configure Database Connection

Edit `config.php` and update your database credentials:

```php
define('DB_HOST', 'localhost');    // Your database host
define('DB_USER', 'root');          // Your phpMyAdmin username
define('DB_PASS', '');              // Your phpMyAdmin password (empty if no password)
define('DB_NAME', 'simrs_db');      // Your database name
```

---

## 3. Set Up Your Web Server

### Option A: Using PHP Built-in Server (Quick Test)

```bash
cd "c:\Users\TASSA\Downloads\APRIL KULIAH\app website capstone"
php -S localhost:8000
```

Then open: `http://localhost:8000/index.html`

### Option B: Using XAMPP / WAMP / MAMP

1. Copy your project folder to:
   - XAMPP: `C:\xampp\htdocs\`
   - WAMP: `C:\wamp\www\`
   - MAMP: `/Applications/MAMP/htdocs/`

2. Access your website at:
   - `http://localhost/app%20website%20capstone/index.html`

---

## 4. Default Login Credentials

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `admin123` |

**Note:** Change these credentials after first login for security!

---

## 5. Project Structure

```
app website capstone/
├── index.html              # Main page
├── auth.html              # Login page (embedded in app.js)
├── modul1.html            # Admisi (Registration)
├── modul2.html            # Workstation Klinis (SOAP)
├── modul3.html            # Unit Koding (ICD-10)
├── modul4.html            # Tracking Berkas
├── modul5.html            # Dashboard & Statistics
├── modul6.html            # Audit Trail
├── app.js                 # Main application logic (UPDATED for MySQL)
├── style.css              # Styling
├── config.php             # Database configuration ⭐ EDIT THIS
├── db_setup.sql           # Database schema & initial data ⭐ IMPORT THIS
└── api/
    ├── login.php          # User authentication
    ├── signup.php         # User registration
    ├── logout.php         # User logout
    ├── check_auth.php     # Check if user is logged in
    ├── get_pasien.php     # Fetch patient data
    ├── create_pasien.php  # Create new patient
    ├── update_pasien.php  # Update patient data
    ├── delete_pasien.php  # Delete patient
    └── audit_logs.php     # Handle audit trail logs
```

---

## 6. Database Schema

### `users` table
Stores user login credentials and profile information

### `pasien` table
Stores all patient medical records with fields for:
- Patient identification (noRM, nama, nik, tglLahir, usia, jk)
- Insurance & clinic info (penjamin, klinik)
- Clinical data (tensi, nadi, suhu, SOAP notes)
- Coding info (icdUtama, icdSekunder, koding)
- Storage info (rak, scanPDF, lengkap)

### `audit_logs` table
Automatically tracks all user activities and data modifications

---

## 7. Features

✅ **User Authentication**
- Secure login with MySQL database
- User registration system
- Session management

✅ **Patient Management**
- Register new patients with auto-generated RM numbers
- Track patient information (demographics, insurance, clinic)

✅ **Clinical Documentation**
- SOAP (Subjective, Objective, Assessment, Plan) forms
- Track vital signs (blood pressure, heart rate, temperature)

✅ **Medical Coding**
- ICD-10 diagnostic coding
- Automatic miscoding alerts
- Severity-based validation

✅ **Medical Records Tracking**
- Physical file tracking (RAK locations)
- Digital media conversion (PDF scanning)
- Quality control status

✅ **Dashboard & Analytics**
- Real-time statistics
- Patient visit counts
- Disease distribution charts

✅ **Audit Trail**
- Complete activity logging
- User action tracking
- Data modification history

---

## 8. Troubleshooting

### "Connection failed" Error
- Check if MySQL server is running
- Verify database credentials in `config.php`
- Make sure `simrs_db` database exists

### "Table doesn't exist" Error
- Import `db_setup.sql` file using phpMyAdmin or MySQL command line
- Check that the database name in `config.php` matches the created database

### Login Not Working
- Verify the default credentials (admin / admin123)
- Check that `simrs_db` database was imported with sample data
- Clear browser cookies and try again

### Changes Not Being Saved
- Check if the `api/` folder is accessible
- Verify that PHP can access the database
- Check browser console for JavaScript errors (F12)

---

## 9. Security Notes

⚠️ **Important:** For production use:
1. Change default admin password
2. Use strong passwords for all users
3. Set `DB_PASS` in `config.php` with a secure password
4. Use HTTPS instead of HTTP
5. Implement proper input validation and sanitization
6. Backup your database regularly

---

## 10. Support & Documentation

For more information on:
- **ICD-10 Coding:** Refer to WHO ICD-10 guidelines
- **SOAP Documentation:** Standard medical documentation format
- **MySQL:** Visit https://dev.mysql.com/doc/
- **PHP:** Visit https://www.php.net/manual/

---

## Next Steps

1. ✅ Create and import the database
2. ✅ Configure `config.php` with your credentials
3. ✅ Start your web server
4. ✅ Open the application and login
5. ✅ Test the patient registration module

**All files are now connected to MySQL! Enjoy your digital medical records system.** 🏥
