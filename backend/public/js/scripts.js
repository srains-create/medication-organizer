let medicationForm = document.querySelector("#medicationForm");

if (medicationForm) {
  medicationForm.addEventListener("submit", addMedication);
}

async function addMedication(event) {
  event.preventDefault();

  const formMessage = document.querySelector("#formMessage");

  const medicationData = {
    medication_name:
      document.querySelector("#medicationName").value.trim(),

    dosing_instructions:
      document.querySelector("#dosingInstructions").value.trim(),

    frequency:
      document.querySelector("#frequency").value,

    scheduled_time:
      document.querySelector("#scheduledTime").value,

    start_date:
      document.querySelector("#startDate").value,

    notes:
      document.querySelector("#notes").value.trim()
  };

  formMessage.textContent = "";

  if (!medicationData.medication_name) {
    formMessage.textContent =
      "Medication name cannot be empty or contain only spaces.";

    document.querySelector("#medicationName").focus();
    return;
  }

  if (!medicationData.dosing_instructions) {
    formMessage.textContent =
      "Dosing instructions cannot be empty or contain only spaces.";

    document.querySelector("#dosingInstructions").focus();
    return;
  }

  if (!medicationData.frequency) {
    formMessage.textContent =
      "Please select a frequency.";

    document.querySelector("#frequency").focus();
    return;
  }

  if (!medicationData.scheduled_time) {
    formMessage.textContent =
      "Please enter a valid scheduled time.";

    document.querySelector("#scheduledTime").focus();
    return;
  }

  if (!medicationData.start_date) {
    formMessage.textContent =
      "Please select a start date.";

    document.querySelector("#startDate").focus();
    return;
  }

  if (medicationData.notes.length > 500) {
    formMessage.textContent =
      "Notes cannot exceed 500 characters.";

    document.querySelector("#notes").focus();
    return;
  }

  try {
    const response = await fetch("/api/medications", {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify(medicationData)
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      formMessage.textContent =
        data.message || "Unable to add medication. Please check your entries.";

      return;
    }

    formMessage.textContent =
      "Medication added successfully.";

    setTimeout(() => {
      window.location.href = "/";
    }, 800);

  } catch (error) {
    console.error("Add medication request failed:", error);

    formMessage.textContent =
      "Unable to add medication right now. Please try again.";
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
      document.querySelector("#editMedicationName").value.trim(),

    dosing_instructions:
      document.querySelector("#editDosingInstructions").value.trim(),
    frequency:
      document.querySelector("#editFrequency").value,

    scheduled_time:
      document.querySelector("#editScheduledTime").value,

    start_date:
      document.querySelector("#editStartDate").value,

    notes:
      document.querySelector("#editNotes").value.trim()
  };

      const formMessage =
      document.querySelector("#editFormMessage");

    formMessage.textContent = "";

    if (!medicationData.medication_name) {
      formMessage.textContent =
        "Medication name cannot be empty.";
      return;
    }

    if (!medicationData.dosing_instructions) {
      formMessage.textContent =
        "Dosing instructions cannot be empty.";
      return;
    }

    if (!medicationData.frequency) {
      formMessage.textContent =
        "Please select a frequency.";
      return;
    }

    if (!medicationData.scheduled_time) {
      formMessage.textContent =
        "Please enter a scheduled time.";
      return;
    }

    if (medicationData.notes.length > 500) {
      formMessage.textContent =
        "Notes cannot exceed 500 characters.";
      return;
    }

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

// medication view preference using localStorage
const medicationViewSelect = document.querySelector("#medicationView");
const medicationCards = document.querySelectorAll(".medication-card");
const MEDICATION_VIEW_KEY = "preferredMedicationView";
function applyMedicationView(view) {
  medicationCards.forEach(function(card) {
    if (view === "compact") {
      card.classList.add("compact-view");
    } else {
      card.classList.remove("compact-view");
    }
  });
}

if (medicationViewSelect) {
  const savedMedicationView = localStorage.getItem(MEDICATION_VIEW_KEY) || "expanded";

  medicationViewSelect.value = savedMedicationView; 
  applyMedicationView(savedMedicationView);

  medicationViewSelect.addEventListener("change", function(event) {
    const selectedView = event.target.value;

    localStorage.setItem(MEDICATION_VIEW_KEY, selectedView);
    applyMedicationView(selectedView);
  });
}