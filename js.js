let bleDevice;
let bleCharacteristic;

const SERVICE_UUID = "12345678-1234-1234-1234-1234567890ab";
const CHARACTERISTIC_UUID = "abcd1234-5678-1234-5678-1234567890ab";

document.addEventListener("DOMContentLoaded", () => {

    const controles = document.querySelectorAll(".control");

    controles.forEach(control => {
        const slider = control.querySelector("input[type='range']");
        const valor = control.querySelector(".valor");

        slider.onchange = function() {
            sendValue(slider.id, slider.value)
        }

        if (!slider || !valor) return;

        const actualizar = () => {
            const porcentaje = (slider.value - slider.min) / (slider.max - slider.min) * 100;

            valor.textContent =
                slider.max == 180 ? slider.value + "°" : slider.value + "%";

            slider.style.background = `
                linear-gradient(
                    to right,
                    rgb(255,204,0) ${porcentaje}%,
                    white ${porcentaje}%
                )
            `;
        };

        actualizar();
        slider.addEventListener("input", actualizar);
    });

});

async function connectBLE() {

    try {

        bleDevice = await navigator.bluetooth.requestDevice({
            filters: [{ name: "ESP32_BRAZO_ROBOT" }],
            optionalServices: [SERVICE_UUID]
        });

        const server = await bleDevice.gatt.connect();
        const service = await server.getPrimaryService(SERVICE_UUID);
        bleCharacteristic = await service.getCharacteristic(CHARACTERISTIC_UUID);

        alert("Conectado al ESP32");

    } catch (error) {
        console.log(error);
    }
}

async function sendValue(servo, angle) {
    if (!bleCharacteristic) return;

    try {
        let message = servo + ":" + angle;

        let encoder = new TextEncoder();
        await bleCharacteristic.writeValue(encoder.encode(message));

        console.log("Enviado:", message);

    } catch (error) {
        console.log("Error BLE:", error);
    }
}


async function home(){

    for (let i = 0; i < 6; i++){

        const slider = document.getElementById(i);
        const valor = document.getElementById("valor" + i);

        if (!slider || !valor) continue;

        slider.value = 90;  

        const porcentaje =
            (slider.value - slider.min) /
            (slider.max - slider.min) * 100;

        valor.textContent = slider.value + "°";

        slider.style.background = `
            linear-gradient(
                to right,
                rgb(255,204,0) ${porcentaje}%,
                white ${porcentaje}%
            )
        `;

        await sendValue(i, slider.value);
        
    }
}

const PASO = 1;

document.querySelectorAll(".botones-angulo").forEach(boton => {

    boton.addEventListener("click", function () {

        const control = this.closest(".control");

        const slider = control.querySelector("input[type='range']");

        const spanValor = control.querySelector(".valor");

        let valorActual = parseInt(slider.value);

        if (this.textContent.includes("⬅️")) {
            valorActual -= PASO;
        } else {
            valorActual += PASO;
        }

        valorActual = Math.max(slider.min, Math.min(slider.max, valorActual));

        slider.value = valorActual;
        spanValor.textContent = slider.value + "°";


        const porcentaje =
            (slider.value - slider.min) /
            (slider.max - slider.min) * 100;

        slider.style.background = `
            linear-gradient(
                to right,
                rgb(255,204,0) ${porcentaje}%,
                white ${porcentaje}%
            )
        `;

        sendValue(slider.id, slider.value);
    });
});