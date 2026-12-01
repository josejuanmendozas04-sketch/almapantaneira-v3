<?php

function formatarNomeProprio($texto)
{
    $minusculas = ['a', 'as', 'da', 'das', 'de', 'do', 'dos', 'e', 'em', 'na', 'nas', 'no', 'nos', 'o', 'os'];
    $palavras = explode(' ', preg_replace('/\s+/u', ' ', mb_strtolower(trim($texto ?? ''), 'UTF-8')));

    foreach ($palavras as $indice => $palavra) {
        if ($indice === 0 || !in_array($palavra, $minusculas, true)) {
            $palavras[$indice] = mb_strtoupper(mb_substr($palavra, 0, 1, 'UTF-8'), 'UTF-8') . mb_substr($palavra, 1, null, 'UTF-8');
        }
    }

    return implode(' ', $palavras);
}
