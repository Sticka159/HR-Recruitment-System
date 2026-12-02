
<?php

require_once __DIR__ . '/db.php';

session_start();

header('Content-Type: application/json; charset=utf-8');

$state = $_POST['state'] ?? '';

switch ($state) {

    case 'CREATE_REQUEST':

        $username = strtolower(
            trim($_SESSION['username'] ?? '')
        );

        $role = strtoupper(
            trim($_SESSION['role'] ?? '')
        );

        $department = $_SESSION['department'] ?? '';

        /*
         * =====================================================
         * URČENÍ STŘEDISKA
         * =====================================================
         */

        if (
            $username === 'jakubec' &&
            $role === 'TECHNOLOG'
        ) {

            $allowedDepartments = [
                'Montáže 1, 3',
                'Lakovna'
            ];

            $requestedDepartment = trim(
                $_POST['department'] ?? ''
            );

            if (
                !in_array(
                    $requestedDepartment,
                    $allowedDepartments,
                    true
                )
            ) {

                http_response_code(400);

                echo json_encode([
                    'success' => false,
                    'message' => 'Invalid department.'
                ]);

                exit;
            }

            $department = $requestedDepartment;
        }

        /*
         * =====================================================
         * POČET POZIC
         * =====================================================
         */

        $positionsCount = max(
            1,
            intval($_POST['positionsCount'] ?? 1)
        );

        /*
         * =====================================================
         * SQL INSERT
         * =====================================================
         */

        $sql = "
            INSERT INTO dbo.RecruitmentRequests
            (
                CreatedAt,
                CreatedBy,
                WorkerType,
                Department,
                PositionName,
                Quantity,
                ShiftType,
                NeededDate,
                CandidateName,
                ExpectedStartDate,
                Priority,
                Status,
                Note
            )
            VALUES
            (
                GETDATE(),
                ?,
                ?,
                ?,
                ?,
                1,
                '',
                ?,
                ?,
                ?,
                'MEDIUM',
                ?,
                ?
            )
        ";

        $params = [

            $_SESSION['user_id'],

            $_POST['workerType'] ?? '',

            $department,

            $_POST['positionName'] ?? '',

            ($_POST['neededDate'] ?? '') === ''
                ? null
                : $_POST['neededDate'],

            ($_POST['candidateName'] ?? '') === ''
                ? null
                : $_POST['candidateName'],

            ($_POST['expectedStartDate'] ?? '') === ''
                ? null
                : $_POST['expectedStartDate'],

            $_POST['status'] ?? 'NEW',

            $_POST['note'] ?? ''
        ];

        /*
         * =====================================================
         * VYTVOŘENÍ POŽADAVKŮ
         * =====================================================
         */

        for ($i = 0; $i < $positionsCount; $i++) {

            $stmt = sqlsrv_query(
                $conn,
                $sql,
                $params
            );

            if ($stmt === false) {

                http_response_code(500);

                echo json_encode([
                    'success' => false,
                    'error' => sqlsrv_errors()
                ]);

                exit;
            }
        }

        echo json_encode([
            'success' => true
        ]);

        break;


    default:

        http_response_code(400);

        echo json_encode([
            'success' => false,
            'message' => 'Unknown state'
        ]);

        break;
}

?>
