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

let editMedicationForm = document.querySelector("#editMedicationForm");

if (editMedicationForm) {
  editMedicationForm.addEventListener("submit", updateMedication);
}

async function updateMedication(event) {
  event.preventDefault();

  let medicationId =
    document.querySelector("#medicationId").value;

  let medicationData = {
    medication_name:
      document.querySelector("#editMedicationName").value,

    dosing_instructions:
      document.querySelector("#editDosingInstructions").value,

    frequency:
      document.querySelector("#editFrequency").value,

    scheduled_time:
      document.querySelector("#editScheduledTime").value,

    start_date:
      document.querySelector("#editStartDate").value,

    notes:
      document.querySelector("#editNotes").value
  };

  let response = await fetch(`/api/medications/${medicationId}`,
    {
      method: "PUT",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify(medicationData)
    }
  );

  let data = await response.json();

  if (data.success) {
    alert(data.message);
    window.location.href = "/";
  } else {
    document.querySelector("#editFormMessage").textContent =
      data.message;
  }
}

let deleteMedicationButtons =
  document.querySelectorAll(".deleteMedicationButton");

deleteMedicationButtons.forEach(function(button) {
  button.addEventListener("click", deleteMedication);
});

async function deleteMedication(event) {
  let medicationId =
    event.target.dataset.medicationId;

  let confirmed = confirm(
    "Are you sure you want to delete this medication?"
  );

  if (!confirmed) {
    return;
  }

  let response = await fetch(
    `/api/medications/${medicationId}`,
    {
      method: "DELETE"
    }
  );

  let data = await response.json();

  if (data.success) {
    alert(data.message);
    window.location.href = "/";
  } else {
    alert(data.message);
  }
}