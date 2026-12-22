<?php

return [
    'GET|/dashboard' => \Mvc\Controller\DashboardController::class,
    'GET|/login' => \Mvc\Controller\LoginFormController::class,
    'POST|/login' => \Mvc\Controller\LoginController::class,
];
