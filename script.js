$(document).ready(function () {
  const STORAGE_KEY = "studentRegistrations";

  function getRegistrations() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  }

  function showError(field, message) {
    $("#" + field).addClass("invalid");
    $("#" + field + "Error").text(message);
  }

  function clearErrors() {
    $(".error").text("");
    $("input, select, textarea").removeClass("invalid");
    $("#successMessage").hide().text("");
  }

  function validateForm() {
    clearErrors();
    let valid = true;

    const requiredFields = [
      ["fullName", "Please enter your full name."],
      ["dob", "Please select your date of birth."],
      ["gender", "Please select your gender."],
      ["email", "Please enter your email address."],
      ["phone", "Please enter your mobile number."],
      ["address", "Please enter your address."],
      ["qualification", "Please select your qualification."],
      ["course", "Please enter your course or stream."],
      ["institution", "Please enter your institution name."],
      ["username", "Please choose a username."],
      ["password", "Please enter a password."],
      ["confirmPassword", "Please confirm your password."]
    ];

    requiredFields.forEach(function (item) {
      if (!$("#" + item[0]).val().trim()) {
        showError(item[0], item[1]);
        valid = false;
      }
    });

    const email = $("#email").val().trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError("email", "Please enter a valid email address.");
      valid = false;
    }

    const phone = $("#phone").val().trim();
    if (phone && !/^[6-9]\d{9}$/.test(phone)) {
      showError("phone", "Enter a valid 10-digit Indian mobile number.");
      valid = false;
    }

    const password = $("#password").val();
    const confirmPassword = $("#confirmPassword").val();
    if (password && password.length < 6) {
      showError("password", "Password must contain at least 6 characters.");
      valid = false;
    }
    if (confirmPassword && password !== confirmPassword) {
      showError("confirmPassword", "Passwords do not match.");
      valid = false;
    }

    if ($("#dob").val()) {
      const birthDate = new Date($("#dob").val() + "T00:00:00");
      if (birthDate >= new Date()) {
        showError("dob", "Date of birth must be in the past.");
        valid = false;
      }
    }

    if (!$("#agree").is(":checked")) {
      $("#agreeError").text("Please confirm the information before submitting.");
      valid = false;
    }
    return valid;
  }

  function renderRegistrations() {
    const registrations = getRegistrations();
    const $list = $("#savedList");
    $list.empty();

    if (registrations.length === 0) {
      $list.html('<p class="empty-state">No registrations saved yet.</p>');
      return;
    }

    registrations.forEach(function (record, index) {
      const $card = $("<div>").addClass("saved-card");
      const $info = $("<div>");
      $("<strong>").text(record.fullName).appendTo($info);
      $("<span>").text(record.course + " · " + record.institution + " · " + record.email).appendTo($info);
      $("<button>").attr({ type: "button", "data-index": index })
        .addClass("delete-one").text("Delete")
        .appendTo($card);
      $card.append($info);
      $list.append($card);
    });
  }

  $("#registrationForm").on("submit", function (event) {
    event.preventDefault();

    if (!validateForm()) {
      const $firstError = $(".invalid").first();
      if ($firstError.length) $firstError.trigger("focus");
      return;
    }

    // Password is deliberately not stored in the browser.
    const registration = {
      fullName: $("#fullName").val().trim(),
      dob: $("#dob").val(),
      gender: $("#gender").val(),
      email: $("#email").val().trim(),
      phone: $("#phone").val().trim(),
      address: $("#address").val().trim(),
      qualification: $("#qualification").val(),
      course: $("#course").val().trim(),
      institution: $("#institution").val().trim(),
      year: $("#year").val(),
      score: $("#score").val().trim(),
      username: $("#username").val().trim(),
      submittedAt: new Date().toLocaleString()
    };

    const registrations = getRegistrations();
    registrations.push(registration);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(registrations));

    $("#successMessage").text("Registration submitted successfully! Your details have been saved in this browser.").fadeIn();
    this.reset();
    clearErrors();
    renderRegistrations();
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  });

  $("#registrationForm").on("reset", function () {
    setTimeout(function () {
      clearErrors();
    }, 0);
  });

  $("#savedList").on("click", ".delete-one", function () {
    const index = Number($(this).attr("data-index"));
    const registrations = getRegistrations();
    registrations.splice(index, 1);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(registrations));
    renderRegistrations();
  });

  $("#clearSaved").on("click", function () {
    if (getRegistrations().length === 0) return;
    if (confirm("Are you sure you want to delete all saved registrations from this browser?")) {
      localStorage.removeItem(STORAGE_KEY);
      renderRegistrations();
    }
  });

  $("#phone").on("input", function () {
    this.value = this.value.replace(/\D/g, "").slice(0, 10);
  });

  $("input, select, textarea").on("input change", function () {
    $(this).removeClass("invalid");
    const errorId = this.id + "Error";
    $("#" + errorId).text("");
  });

  renderRegistrations();
});
