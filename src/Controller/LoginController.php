<?php

namespace Mvc\Controller;

use Mvc\Helper\FlashMessageTrait;
use Nyholm\Psr7\Response;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\RequestHandlerInterface;

class LoginController implements RequestHandlerInterface
{
    use FlashMessageTrait;
    private \PDO $pdo;


    public function __construct()
    {
        $db = __DIR__ . '/../../banco.sqlite';
        $this->pdo = new \PDO("sqlite:$db");
    }

    public function handle(ServerRequestInterface $request): ResponseInterface
    {
        $userMail = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);
        $userPass = filter_input(INPUT_POST, 'senha');

        $sql = 'SELECT * FROM users WHERE email = ?';
        $stmt = $this->pdo->prepare($sql);
        $stmt->bindValue(1, $userMail);
        $stmt->execute();

        $userData  = $stmt->fetch(\PDO::FETCH_ASSOC);
        $checkPass = password_verify($userPass, $userData['password']);
 
        if (!$checkPass) {
            $this->newMessage('Email ou password invalidos.');
            return new Response(400, ['Location' => '/login']);
        }
        return new Response(200, ['Location' => '/dashboard']);
    }
}
