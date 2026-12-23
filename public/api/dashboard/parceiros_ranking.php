<?php

$data = [
    ['Melius Pagamentos', 'Débito Direto, Mastercard', 14210],
    ['AutoQuita', 'Débito Direto', 9876],
    ['Banco Parceiro S.A.', 'Transações bancárias', 7420],
    ['Loja Opah', 'Opah', 6210],
    ['Despachante Curitiba', 'Detran/PR', 3122]
];

echo json_encode($data, true);
