let medicationForm = document.querySelector("#medicationForm");

if (medicationForm) {
  medicationForm.addEventListener("submit", addMedication);
}

async function addMedication(event) {
  event.preventDefault();

  const formMessage = document.querySelector("#formMessage");

  const submitButton =
  medicationForm.querySelector('button[type="submit"]');

  if (submitButton.disabled) {
    return;
  }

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

  submitButton.disabled = true;
  submitButton.textContent = "Adding...";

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

      submitButton.disabled = false;
      submitButton.textContent = "Add Medication";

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

    submitButton.disabled = false;
    submitButton.textContent = "Add Medication";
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
    await openModal('alert',
      {message: data.message}
    );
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
    event.currentTarget.dataset.medicationId;

  let confirmed = await openModal("confirm", 
    {message: "Are you sure you want to delete this medication?"}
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
    await openModal('alert', {message: data.message});
    window.location.href = "/";
  } else {
    await openModal('alert', {message: data.message});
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

const showAddPharmacyButton =
  document.querySelector("#showAddPharmacyButton");

const pharmacyForm =
  document.querySelector("#pharmacyForm");

const pharmacyIdInput =
  document.querySelector("#pharmacyId");

const pharmacyNameInput =
  document.querySelector("#pharmacyName");

const pharmacyPhoneInput =
  document.querySelector("#pharmacyPhone");

const pharmacyAddressInput =
  document.querySelector("#pharmacyAddress");

const pharmacyNotesInput =
  document.querySelector("#pharmacyNotes");

const pharmacyMessage =
  document.querySelector("#pharmacyMessage");

const savePharmacyButton =
  document.querySelector("#savePharmacyButton");

const cancelPharmacyButton =
  document.querySelector("#cancelPharmacyButton");

if (showAddPharmacyButton && pharmacyForm) {
  showAddPharmacyButton.addEventListener("click", () => {
    pharmacyIdInput.value = "";
    pharmacyNameInput.value = "";
    pharmacyPhoneInput.value = "";
    pharmacyAddressInput.value = "";
    pharmacyNotesInput.value = "";

    savePharmacyButton.textContent = "Add Pharmacy";
    pharmacyMessage.textContent = "";
    pharmacyForm.hidden = false;

    pharmacyNameInput.focus();
  });
}

if (cancelPharmacyButton) {
  cancelPharmacyButton.addEventListener("click", () => {
    pharmacyForm.hidden = true;
    pharmacyMessage.textContent = "";
  });
}

document.querySelectorAll(".editPharmacyButton")
  .forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".pharmacy-card");

      pharmacyIdInput.value = card.dataset.id;
      pharmacyNameInput.value = card.dataset.name;
      pharmacyPhoneInput.value = card.dataset.phone;
      pharmacyAddressInput.value = card.dataset.address;
      pharmacyNotesInput.value = card.dataset.notes;

      savePharmacyButton.textContent = "Update Pharmacy";
      pharmacyMessage.textContent = "";
      pharmacyForm.hidden = false;

      pharmacyNameInput.focus();
    });
  });

if (pharmacyForm) {
  pharmacyForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const pharmacyId = pharmacyIdInput.value;

    const pharmacyData = {
      pharmacy_name: pharmacyNameInput.value.trim(),
      phone: pharmacyPhoneInput.value.trim(),
      address: pharmacyAddressInput.value.trim(),
      notes: pharmacyNotesInput.value.trim()
    };

    pharmacyMessage.textContent = "";

    if (!pharmacyData.pharmacy_name) {
      pharmacyMessage.textContent =
        "Pharmacy name cannot be empty.";

      pharmacyNameInput.focus();
      return;
    }

    const url = pharmacyId
      ? `/api/pharmacies/${pharmacyId}`
      : "/api/pharmacies";

    const method = pharmacyId ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(pharmacyData)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        pharmacyMessage.textContent =
          data.message || "Unable to save pharmacy.";
        return;
      }

      pharmacyMessage.textContent = data.message;

      setTimeout(() => {
        window.location.reload();
      }, 700);

    } catch (error) {
      console.error("Pharmacy save request failed:", error);

      pharmacyMessage.textContent =
        "Unable to save pharmacy right now.";
    }
  });
}

document.querySelectorAll(".deletePharmacyButton")
  .forEach((button) => {
    button.addEventListener("click", async () => {
      const card = button.closest(".pharmacy-card");
      const pharmacyId = card.dataset.id;
      const pharmacyName = card.dataset.name;

      const confirmed = await openModal("confirm",
        {message: `Delete ${pharmacyName}?`}
      );

      if (!confirmed) {
        return;
      }

      try {
        const response = await fetch(
          `/api/pharmacies/${pharmacyId}`,
          {
            method: "DELETE"
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          pharmacyMessage.textContent =
            data.message || "Unable to delete pharmacy.";
          return;
        }

        pharmacyMessage.textContent = data.message;

        setTimeout(() => {
          window.location.reload();
        }, 700);

      } catch (error) {
        console.error("Pharmacy delete request failed:", error);

        pharmacyMessage.textContent =
          "Unable to delete pharmacy right now.";
      }
    });
  });

// create taken or missed dose records
const doseStatusButtons = document.querySelectorAll(".doseStatusButton");

doseStatusButtons.forEach(function(button) {
  button.addEventListener("click",createDoselog);
});

async function createDoselog(event) {
  const selectedButton = event.currentTarget;
  const medicationCard = selectedButton.closest(".medication-card");

  const doseMessage = medicationCard.querySelector(".doseMessage");
  
  const medicationId = selectedButton.dataset.medicationId;
  const status = selectedButton.dataset.status;

  const medicationName = selectedButton.dataset.medicationName;

  const confirmed = await openModal("confirm",
    {message: `Mark ${medicationName} as ${status}?`}
  );
  
  if (!confirmed) {
    return;
  }
  const now = new Date();
  const scheduledDate = now.toLocaleDateString("en-CA");
  const timeTaken = status === "taken" ? now.toTimeString().slice(0, 8) : null;

  const doseData = {
    medication_id: Number(medicationId),
    status: status,
    scheduled_date: scheduledDate,
    time_taken: timeTaken,
    notes: status === "taken" ? "Dose taken on time." : "Dose missed."
  };

  const cardButtons = medicationCard.querySelectorAll(".doseStatusButton");
  cardButtons.forEach(function(button) {
    button.disabled = true;
  });

  doseMessage.textContent = "Saving dose record...";

  try {
    const response = await fetch("/api/dose-logs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(doseData)
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      doseMessage.textContent =
        data.message || "Unable to save dose record.";
      return;
    }

    doseMessage.textContent =
      `${medicationName} marked as ${status} successfully.`;

    //remove msg after a bit
    setTimeout(() => {
      doseMessage.textContent = '';
    }, 2000);

  } catch (error) {
    console.error("Create dose log request failed:", error);
    doseMessage.textContent =
      "Unable to save dose record right now. Please try again.";
  }
  finally {
    cardButtons.forEach(function(button) {
      button.disabled = false;
    });
  }
}
// Show or hide the OpenFDA medication search
const showDrugSearchButton =
  document.querySelector("#showDrugSearchButton");

const closeDrugSearchButton =
  document.querySelector("#closeDrugSearchButton");

const savedMedicationsSection =
  document.querySelector("#savedMedicationsSection");

const drugSearchSection =
  document.querySelector("#drugSearchSection");

if (
  showDrugSearchButton &&
  savedMedicationsSection &&
  drugSearchSection
) {
  showDrugSearchButton.addEventListener("click", function() {
    savedMedicationsSection.hidden = true;
    drugSearchSection.hidden = false;
  });
}

if (
  closeDrugSearchButton &&
  savedMedicationsSection &&
  drugSearchSection
) {
  closeDrugSearchButton.addEventListener("click", function() {
    drugSearchSection.hidden = true;
    savedMedicationsSection.hidden = false;
  });
}

// OpenFDA drug-label search
const searchButton = document.getElementById("drugSearchButton");

if (searchButton) {
  searchButton.addEventListener("click", searchDrug);
}
let drugSearchInput = document.querySelector('#drugSearchInput')
if (drugSearchInput !== null) {
  drugSearchInput.addEventListener("keydown", (e) => {
    if (e.key == "Enter") {
      searchDrug();
    };
  });
}

async function searchDrug() {

  const drugName = document.getElementById("drugSearchInput").value.trim();

  if (drugName === "") {
    document.getElementById("drugSearchMessage").textContent =
      "Please enter a medication name.";

    return;
  }

  try {

    const response = await fetch(
      `https://api.fda.gov/drug/label.json?search=openfda.brand_name:${drugName}+OR+openfda.generic_name:${drugName}&limit=1`
    );

    if (!response.ok) {
      throw new Error("Medication not found");
    }

    const data = await response.json();

    const drug = data.results[0];

    document.getElementById("drugResultName").textContent =
      drug.openfda?.brand_name?.[0] || drugName;

    document.getElementById("drugResultManufacturer").textContent =
      drug.openfda?.manufacturer_name?.[0] || "Not available";

    document.getElementById("drugResultPurpose").textContent =
      drug.purpose?.[0] ||
      drug.indications_and_usage?.[0] ||
      "Not available";

    document.getElementById("drugResultWarnings").textContent =
      drug.warnings?.[0] || "No warnings available.";

    document.getElementById("drugSearchResult").hidden = false;

    document.getElementById("drugSearchMessage").textContent =
      "Medication information found.";

  }
  catch (error) {

    document.getElementById("drugSearchResult").hidden = true;

    document.getElementById("drugSearchMessage").textContent =
      "No medication information found.";

    console.log(error);

  }

}

// Edit an existing dose history record
const editDoseForm = document.getElementById("editDoseForm");

if (editDoseForm) {
    editDoseForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const doseLogId = document.getElementById("doseLogId").value;
        const medicationId = document.getElementById("medicationId").value;
        const scheduledDate = document.getElementById("scheduledDate").value;
        const status = document.getElementById("doseStatus").value;
        const timeTaken = document.getElementById("timeTaken").value;
        const notes = document.getElementById("doseNotes").value;
        const message = document.getElementById("editDoseMessage");

        try {
            const response = await fetch(`/api/dose-logs/${doseLogId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    medication_id: medicationId,
                    scheduled_date: scheduledDate,
                    status: status,
                    time_taken: timeTaken || null,
                    notes: notes
                })
            });

            if (!response.ok) {
                throw new Error("Unable to update dose record.");
            }

            message.textContent = "Dose record updated successfully.";
            
            //redirect to dose history page
            setTimeout(() => {
              window.location.href = "/dose_history";
            }, 800);
        } catch (error) {
            console.error(error);
            message.textContent = "Unable to update dose record.";
        }
    });
}

// Delete a dose history record
const deleteDoseButtons =
    document.querySelectorAll(".deleteDoseButton");

deleteDoseButtons.forEach(function(button) {

    button.addEventListener("click", async function() {

        const doseLogId = button.dataset.id;

        const confirmed = await openModal("confirm",
            {message: "Are you sure you want to delete this dose record?"}
        );

        if (!confirmed) {
            return;
        }

        try {

            const response = await fetch(
                `/api/dose-logs/${doseLogId}`,
                {
                    method: "DELETE"
                }
            );

            const data = await response.json();
            if (!response.ok || !data.success) {
                // alert(
                //     data.message ||
                //     "Unable to delete dose record."
                // );
                await openModal('alert', 
                  { message: 
                      (data.message || 
                      "Unable to delete dose record.")
                  })
                return;
            }

            await openModal("alert", {
              message: "Dose record deleted successfully."
            });

        } catch (error) {
            console.error(
                "Delete dose record request failed:",
                error
            );
            await openModal ( 'alert',
                {message: "Unable to delete dose record right now."}
            );
        }

    });

});

// Daily motivational quote from the Quotable API
const dailyQuoteText =
  document.querySelector("#dailyQuoteText");

const dailyQuoteAuthor =
  document.querySelector("#dailyQuoteAuthor");

if (dailyQuoteText && dailyQuoteAuthor) {
  loadDailyQuote();
}



async function loadDailyQuote() {
  dailyQuoteText.textContent =
    "Loading today's quote...";

  dailyQuoteAuthor.textContent = "";

  try {
    const response = await fetch(
      "https://dummyjson.com/quotes/random"
    );

    if (!response.ok) {
      throw new Error("Quote API request failed");
    }

    const quotes = await response.json();

    // if (!Array.isArray(quotes) || quotes.length === 0) {
    //   throw new Error("No quote was returned");
    // }

    const quote = quotes.quote;
    const author = quotes.author;

    dailyQuoteText.textContent =
      `"${quote}"`;

    dailyQuoteAuthor.textContent =
      author
        ? `By ${author}`
        : "Author unavailable";

  } catch (error) {
    console.error(
      "Daily quote request failed:",
      error
    );

    dailyQuoteText.textContent =
      "\"Small steps every day can lead to meaningful progress.\"";

    dailyQuoteAuthor.textContent =
      "Medication Organizer";
  }
}

// shows the modal
let modal_openers = document.querySelectorAll('.modal-opener');
let modal_container = document.querySelector('#modal_container');
let modal_closers = document.querySelectorAll('.modal-closer');

for (opener of modal_openers) {
  opener.addEventListener("click", handleMedsModalClick);
}

for (closer of modal_closers) {
  closer.addEventListener("click", closeModal);
}

function handleMedsModalClick(event) {
  const modalType = event.currentTarget.dataset.modal;
  console.log(`handleModalClick() type detected: ${modalType}`);
  openModal(modalType, {
    med_id: this.id,
  });
}

// openModal() takes different options depending on modalType
// modalType: 'confirm'/'alert' -> options: message (the message to be displayed)
// modalType: 'meds-dose-log' -> options: med_id (the medication to get dose logs for)
async function openModal(modalType, options = {}) {
  // CUSTOM CONFIRM/ALERT 
  if (modalType == 'confirm' || modalType == 'alert') {
    console.log('showing confirm modal');
    // ----PREPARING MODAL DISPLAY----
    // hide X button
    document.querySelector('#modal-xmark').hidden = true;

    //show message
    let modalContent = document.querySelector('.modal-content');
    let message = document.createElement('p');
    message.textContent = options.message;
    modalContent.appendChild(message);

    //get buttons
    let ok_btn = document.querySelector("#ok-btn");
    let cancel_btn = document.querySelector("#cancel-btn");

    //show buttons
    ok_btn.hidden = false;
    if (modalType == 'confirm') {
      cancel_btn.hidden = false;
    } else {
      cancel_btn.hidden = true;
    }

    // unhide modal
    modal_container.classList.add('show');

    return new Promise((resolve) => {
      ok_btn.onclick = (e) => {
        e.stopPropagation();
        console.log('promise resolve true');
        resolve(true);
        closeModal();
      };

      cancel_btn.onclick = (e) => {
        e.stopPropagation();
        console.log('promise resolve false');
        resolve(false);
        closeModal();
      }

      modal_container.onclick = () => {
        console.log('promise resolve false');
        resolve(false);
        closeModal();
      }
    });
  }
  //---MEDICATION.EJS LOGS---//
  else if (modalType == 'meds-dose-log') {
    // show X button
    document.querySelector('#modal-xmark').hidden = false;
    // hide ok/cancel buttons
    let ok_btn = document.querySelector("#ok-btn");
    let cancel_btn = document.querySelector("#cancel-btn");
    ok_btn.hidden = true;
    cancel_btn.hidden = true;

    //----POPULATING MODAL-----//

    //get med id
    const med_id = options.med_id;
    
    //query server (web api) for med dose logs
    console.log('fetching med dose logs...');
    let url = `/api/med-dose-logs/${med_id}`;
    let response = await fetch(url);
    let data = await response.json();
    let rows = data.data;
    console.log(`fetched med dose logs from ${url}`);

    // set modal header
    document.querySelector('.modal-header').innerHTML = 
    `<i class="fa-regular fa-clock"></i>
       Dose History`;

    // if no records found
    if (rows.length == 0) {
      let msg = document.createElement('p');
      msg.textContent = "No dose history found for this medication.";
      document.querySelector('.modal-content').appendChild(msg);
    } 
    // display records
    else {
      // generate table
      const table = document.createElement("table");
      const thead = table.createTHead();
      const headerRow = thead.insertRow();
      const cols = [
        // label = frontend col name, attr = backend col name
        {label: "Scheduled Date", attr: "scheduled_date"},
        {label: "Status", attr: "status"},
        {label: "Time Taken", attr: "time_taken"},
        {label: "Notes", attr: "notes"},
      ];

      // generating table header
      cols.forEach(col => {
        const th = document.createElement("th");
        th.textContent = col.label;
        headerRow.appendChild(th);
      });

      // generating table body
      const tBody = table.createTBody();

      rows.forEach(row => {
        let tr = tBody.insertRow();
        cols.forEach(col => {
          const td = tr.insertCell();

          //getting cell value
          let cellValue = row[col.attr]; // eg. row[i].notes

          // convert date into readable value
          if (col.attr == "scheduled_date") {
            cellValue = new Date(cellValue).toLocaleDateString();
          }

          // placing cell value in cell
          td.textContent = cellValue;
        })
        
        tBody.appendChild(tr);
        // put generated table in html
        document.querySelector('.modal-content').appendChild(table);
      }
    )};

    //show modal
    modal_container.classList.add('show');
  }

  
  
  
}

function closeModal() {
  // hide modal
  modal_container.classList.remove('show');

  // depopulate modal
  let modalHeader = document.querySelector('.modal-header');
  let modalContent = document.querySelector('.modal-content');
  modalHeader.innerHTML = "";
  modalContent.innerHTML = "";


  };
