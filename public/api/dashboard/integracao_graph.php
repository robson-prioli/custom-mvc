<?php

$dias = filter_input(INPUT_GET, 'dias', FILTER_VALIDATE_INT);
if (!empty($dias)) {

    $d = new DateTime('now');

    list($dia, $falha, $concluida) = [[], [], []];
    for ($x = 0; $x <= $dias - 1; $x++) {
        $date  = $d->format('d/m');
        $isFds = in_array($d->format('w'), [0, 6]);

        array_push($concluida, (($isFds ? 2300 : 3700) + rand(0, 480)));
        array_push($falha, rand(0, 420));
        array_push($dia, $date);

        $d->modify('+1 day');
    }

    echo json_encode(['dia' => $dia, 'falha' => $falha, 'concluida' => $concluida], true);
}
