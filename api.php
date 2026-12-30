<?php
header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

try {
    $pdo = new PDO(
        "mysql:host=127.0.0.1;dbname=devsnippet_db;charset=utf8mb4",
        "root",
        "",
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    $method = $_SERVER['REQUEST_METHOD'];

    if ($method === 'GET') {
        $stmt = $pdo->query("SELECT * FROM snippets ORDER BY created_at DESC, title ASC");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $input = json_decode(file_get_contents("php://input"), true) ?? [];

    if ($method === 'POST') {
        $stmt = $pdo->prepare(
            "INSERT INTO snippets (id, title, language, scope, code, created_at)
             VALUES (:id, :title, :language, :scope, :code, :created_at)"
        );
        $stmt->execute([
            ':id'         => $input['id'] ?? bin2hex(random_bytes(8)),
            ':title'      => $input['title'] ?? '',
            ':language'   => $input['language'] ?? '',
            ':scope'      => $input['scope'] ?? 'Kişisel',
            ':code'       => $input['code'] ?? '',
            ':created_at' => $input['created_at'] ?? date('Y-m-d'),
        ]);
        echo json_encode(["ok" => true], JSON_UNESCAPED_UNICODE);
        exit;
    }

    if ($method === 'PUT') {
        $stmt = $pdo->prepare(
            "UPDATE snippets
             SET title = :title, language = :language, scope = :scope, code = :code, created_at = :created_at
             WHERE id = :id"
        );
        $stmt->execute([
            ':id'         => $input['id'] ?? '',
            ':title'      => $input['title'] ?? '',
            ':language'   => $input['language'] ?? '',
            ':scope'      => $input['scope'] ?? 'Kişisel',
            ':code'       => $input['code'] ?? '',
            ':created_at' => $input['created_at'] ?? date('Y-m-d'),
        ]);
        echo json_encode(["ok" => true], JSON_UNESCAPED_UNICODE);
        exit;
    }

    if ($method === 'DELETE') {
        $id = $_GET['id'] ?? ($input['id'] ?? '');
        $stmt = $pdo->prepare("DELETE FROM snippets WHERE id = :id");
        $stmt->execute([':id' => $id]);
        echo json_encode(["ok" => true], JSON_UNESCAPED_UNICODE);
        exit;
    }

    http_response_code(405);
    echo json_encode(["ok" => false, "error" => "Desteklenmeyen HTTP metodu."], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["ok" => false, "error" => $e->getMessage()], JSON_UNESCAPED_UNICODE);
}
