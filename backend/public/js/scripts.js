let medicationForm = document.querySelector("#medicationForm");

if (medicationForm) {
  medicationForm.addEventListener("submit", addMedication);
}

async function addMedication(event) {
  event.preventDefault();

  let medicationData = {
    medication_name:
      document.querySelector("#medicationName").value,

    dosing_instructions:
      document.querySelector("#dosingInstructions").value,

    frequency:
      document.querySelector("#frequency").value,

    scheduled_time:
      document.querySelector("#scheduledTime").value,

    start_date:
      document.querySelector("#startDate").value,

    notes:
      document.querySelector("#notes").value
  };

  let response = await fetch("/api/medications", {
    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify(medicationData)
  });

  let data = await response.json();

  if (data.success) {
    alert(data.message);
    window.location.href = "/";
  } else {
    document.querySelector("#formMessage").textContent =
      data.message;
  }
}