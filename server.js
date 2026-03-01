const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./db');

const app = express();
const port = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Validation helper
function validateEmployee(data) {
    const errors = [];
    if (!data.name || data.name.length < 5 || data.name.length > 20) {
        errors.push("Nama karyawan harus antara 5 hingga 20 karakter.");
    }
    if (!data.age || parseInt(data.age) <= 20) {
        errors.push("Umur karyawan harus lebih besar dari 20 tahun.");
    }
    if (!data.address || data.address.length < 10 || data.address.length > 40) {
        errors.push("Alamat karyawan harus antara 10 hingga 40 karakter.");
    }
    if (!data.phone || data.phone.length < 9 || data.phone.length > 12 || !data.phone.startsWith("08")) {
        errors.push("Nomor telepon harus antara 9 hingga 12 karakter dan dimulai dengan '08'.");
    }
    return errors;
}

// Routes
app.get('/', (req, res) => {
    db.all("SELECT * FROM employees", [], (err, rows) => {
        if (err) return res.status(500).send("Database error");
        res.render('index', { employees: rows, errors: null, formData: {} });
    });
});

app.post('/add', (req, res) => {
    const { name, age, address, phone } = req.body;
    const errors = validateEmployee({ name, age, address, phone });

    if (errors.length > 0) {
        db.all("SELECT * FROM employees", [], (err, rows) => {
            res.render('index', { employees: rows, errors, formData: req.body });
        });
        return;
    }

    db.run("INSERT INTO employees (name, age, address, phone) VALUES (?, ?, ?, ?)", [name, parseInt(age), address, phone], (err) => {
        if (err) return res.status(500).send("Database error");
        res.redirect('/');
    });
});

app.get('/edit/:id', (req, res) => {
    const id = req.params.id;
    db.get("SELECT * FROM employees WHERE id = ?", [id], (err, row) => {
        if (err || !row) return res.status(404).send("Employee not found");
        res.render('edit', { employee: row, errors: null });
    });
});

app.post('/edit/:id', (req, res) => {
    const id = req.params.id;
    const { name, age, address, phone } = req.body;
    const errors = validateEmployee({ name, age, address, phone });

    if (errors.length > 0) {
        const employee = { id, name, age, address, phone };
        return res.render('edit', { employee, errors });
    }

    db.run("UPDATE employees SET name = ?, age = ?, address = ?, phone = ? WHERE id = ?", [name, parseInt(age), address, phone, id], (err) => {
        if (err) return res.status(500).send("Database error");
        res.redirect('/');
    });
});

app.post('/delete/:id', (req, res) => {
    const id = req.params.id;
    db.run("DELETE FROM employees WHERE id = ?", [id], (err) => {
        if (err) return res.status(500).send("Database error");
        res.redirect('/');
    });
});

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});
