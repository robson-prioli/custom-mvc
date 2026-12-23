<?php

$data = [
    [
        'nome' => 'Débito Direto',
        'desc' => 'Consulta de débitos veiculares',
        'icone' => 'carro',
        'recebidas' => 18420,
        'concluidas' => 18102,
        'link' => '/dashboard/debito-direto'
    ],
    [
        'nome' => 'Api Mastercard',
        'desc' => 'Autorização e vault de cartões',
        'icone' => 'cartao',
        'recebidas' => 12880,
        'concluidas' => 12611
    ],
    [
        'nome' => 'Transações bancárias',
        'desc' => 'TED e boletos',
        'icone' => 'banco',
        'recebidas' => 9640,
        'concluidas' => 9318
    ],
    [
        'nome' => 'Opah',
        'desc' => 'Pedidos e conciliação',
        'icone' => 'carrinho',
        'recebidas' => 6210,
        'concluidas' => 5160
    ],
    [
        'nome' => 'Simulação de pagamento',
        'desc' => 'Parcelamento e taxas',
        'icone' => 'calculadora',
        'recebidas' => 4975,
        'concluidas' => 4890
    ],
    [
        'nome' => 'Detran/PR',
        'desc' => 'Consulta de veículos no Paraná',
        'icone' => 'carro',
        'recebidas' => 3122,
        'concluidas' => 1874
    ],
    [
        'nome' => 'Onboarding de clientes',
        'desc' => 'Cadastro e KYC',
        'icone' => 'usuario',
        'recebidas' => 1408,
        'concluidas' => 1366
    ],
    [
        'nome' => 'Chargeback',
        'desc' => 'Recebimento de disputas',
        'icone' => 'volta',
        'recebidas' => 214,
        'concluidas' => 209
    ],
    [
        'nome' => 'Nfse Ginfes',
        'desc' => 'Emissão de notas de serviço',
        'icone' => 'documento',
        'recebidas' => 0,
        'concluidas' => 0
    ]

];

echo json_encode($data, JSON_UNESCAPED_UNICODE);
