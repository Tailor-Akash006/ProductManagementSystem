``﻿# Product Management System

A full-stack inventory application built with Spring Boot, Spring Data JPA, Bootstrap 5, and vanilla JavaScript. The UI is served from `src/main/resources/static/` and calls the REST API using `fetch()`.

## Run locally

Requirements: JDK 17+ and Maven 3.6.3+.

```bash
mvn spring-boot:run
```

The default `local` profile uses a file-backed H2 database at `./data/productdb`, so records persist across restarts. Open <http://localhost:8080>. H2 console: <http://localhost:8080/h2-console> (JDBC URL `jdbc:h2:file:./data/productdb`, user `sa`, blank password).

## Run with MySQL

MySQL is the project database profile and uses environment-backed connection settings. Create or allow creation of a `productdb` database, then set credentials and run:

```powershell
$env:SPRING_PROFILES_ACTIVE = 'mysql'
$env:DB_USERNAME = 'your-mysql-user'
$env:DB_PASSWORD = 'your-mysql-password'
mvn spring-boot:run
```

`DB_URL` can override the default JDBC URL (`jdbc:mysql://localhost:3306/productdb?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC`). The profile creates/updates the schema through JPA.

## Features

- Create, list, view, update, and delete products.
- Product fields: `productId`, `productName`, `category`, `price`, `quantity`.
- Required name and category; price greater than `0.00`; quantity zero or greater.
- Low-stock warning when quantity is below 5.
- Reports for minimum price, case-insensitive category, and top-stock products.
- Responsive Bootstrap form and table with edit, delete confirmation, report controls, and summary counts.
- Server-side validation and JSON error responses for invalid input or missing products.

## REST API

Base URL: `/api/v1/products`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/products` | List all products |
| GET | `/api/v1/products/{id}` | Get one product |
| POST | `/api/v1/products` | Create a product (201 Created) |
| PUT | `/api/v1/products/{id}` | Update a product |
| DELETE | `/api/v1/products/{id}` | Delete a product (204 No Content) |
| GET | `/api/v1/products/reports/price?minPrice=100` | Products with price at least the minimum |
| GET | `/api/v1/products/reports/category?category=Electronics` | Case-insensitive category filter |
| GET | `/api/v1/products/reports/top-stock?limit=5` | Highest-stock products (limit 1–100) |

Example create body:

```json
{
  "productName": "Wireless Mouse",
  "category": "Electronics",
  "price": 799.00,
  "quantity": 12
}
```

The dynamic top-stock limit uses `PageRequest` with a pageable Spring Data query.
## Application Screenshots

### 1. Main Interface
![Main Interface](output/interface.png)

### 2. Add Product
![Add Product](output/add.png)

### 3. Edit Product
![Edit Product](output/edit.png)

### 4. Delete Product
![Delete Product](output/delete.png)

### 5. Product Reports
![Product Reports](output/productreports.png)


### 6. H2 Database Console

![H2 Database Console](output/h2%20console.png)

