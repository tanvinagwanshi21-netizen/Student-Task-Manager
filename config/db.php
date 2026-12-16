
<?php

// Use local database configuration when running on your computer
$localConfig = __DIR__ . '/db.local.php';

if (file_exists($localConfig)) {
    require $localConfig;
    return;
}

// Use Render environment variables after deployment
$host = getenv('DB_HOST');
$port = getenv('DB_PORT') ?: '5432';
$dbname = getenv('DB_NAME');
$username = getenv('DB_USER');
$password = getenv('DB_PASSWORD');
$endpoint = getenv('DB_ENDPOINT');

$dsn = "pgsql:host=$host;port=$port;dbname=$dbname;sslmode=require";

if (!empty($endpoint)) {
    $dsn .= ";options='endpoint=$endpoint'";
}

try {
    $pdo = new PDO($dsn, $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Database connection failed: " . $e->getMessage());
}
