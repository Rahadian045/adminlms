import Swal from "sweetalert2";

export function showAlert({ type, title, message }) {
    Swal.fire({
        icon: type,              // success | error | warning | info
        title: title,
        html: message,           // ✅ PENTING: pakai html
        confirmButtonColor: "#7b2cbf",
    });
}
