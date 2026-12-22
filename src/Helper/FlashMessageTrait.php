<?php

namespace Mvc\Helper;

trait FlashMessageTrait
{
    private function newMessage(string $msgError)
    {
        $_SESSION['error_message'] = $msgError;
    }
}
