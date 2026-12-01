document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('form[data-filtro-automatico]').forEach(function (form) {
        let espera;

        function filtrar() {
            clearTimeout(espera);
            form.requestSubmit();
        }

        form.addEventListener('input', function (evento) {
            if (evento.target.matches('input[type="text"], input[type="search"], input[type="number"], input:not([type])')) {
                clearTimeout(espera);
                espera = setTimeout(filtrar, 400);
            }
        });

        form.addEventListener('change', function (evento) {
            if (evento.target.matches('select, input[type="date"], input[type="month"], input[type="checkbox"], input[type="radio"]')) {
                filtrar();
            }
        });
    });
});
