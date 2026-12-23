<?php

return [
    'GET|/login' => \Mvc\Controller\LoginFormController::class,
    'POST|/login' => \Mvc\Controller\LoginController::class,
    'GET|/dashboard' => \Mvc\Controller\DashboardController::class,
    'GET|/dashboard/debito-direto' => \Mvc\Controller\DebitoDiretoController::class,
];
