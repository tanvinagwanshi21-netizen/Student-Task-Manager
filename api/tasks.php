
<?php
header("Content-Type: application/json");

require_once "../config/db.php";

// Get request method
$method = $_SERVER["REQUEST_METHOD"];

try {

    // GET: Fetch all tasks
    if ($method == "GET") {

        $stmt = $pdo->query(
            "SELECT * FROM tasks ORDER BY id DESC"
        );

        $tasks = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode($tasks);
    }

    // POST: Add a new task
    elseif ($method == "POST") {

        $data = json_decode(file_get_contents("php://input"), true);

        $title = trim($data["title"] ?? "");
        $description = trim($data["description"] ?? "");

        if ($title == "") {
            http_response_code(400);
            echo json_encode(["error" => "Task title is required"]);
            exit;
        }

        $stmt = $pdo->prepare(
            "INSERT INTO tasks (title, description)
             VALUES (:title, :description)
             RETURNING id"
        );

        $stmt->execute([
            ":title" => $title,
            ":description" => $description
        ]);

        $id = $stmt->fetchColumn();

        echo json_encode([
            "message" => "Task added successfully",
            "id" => $id
        ]);
    }

    // PUT: Update task status
    elseif ($method == "PUT") {

        $data = json_decode(file_get_contents("php://input"), true);

        $id = $data["id"] ?? null;
        $status = $data["status"] ?? "";

        if (!$id || !in_array($status, ["Pending", "Completed"])) {
            http_response_code(400);
            echo json_encode(["error" => "Invalid task ID or status"]);
            exit;
        }

        $stmt = $pdo->prepare(
            "UPDATE tasks
             SET status = :status
             WHERE id = :id"
        );

        $stmt->execute([
            ":status" => $status,
            ":id" => $id
        ]);

        if ($stmt->rowCount() > 0) {
            echo json_encode(["message" => "Task updated successfully"]);
        } else {
            echo json_encode(["message" => "Task not found or no changes made"]);
        }
    }

    // DELETE: Delete a task
    elseif ($method == "DELETE") {

        $data = json_decode(file_get_contents("php://input"), true);

        $id = $data["id"] ?? null;

        if (!$id) {
            http_response_code(400);
            echo json_encode(["error" => "Task ID is required"]);
            exit;
        }

        $stmt = $pdo->prepare(
            "DELETE FROM tasks WHERE id = :id"
        );

        $stmt->execute([":id" => $id]);

        if ($stmt->rowCount() > 0) {
            echo json_encode(["message" => "Task deleted successfully"]);
        } else {
            http_response_code(404);
            echo json_encode(["error" => "Task not found"]);
        }
    }

    else {
        http_response_code(405);
        echo json_encode(["error" => "Method not allowed"]);
    }

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "error" => "Database error",
        "details" => $e->getMessage()
    ]);
}
?>
