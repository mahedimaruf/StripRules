(async function() {
    console.log("--- Addon Start ---");

    // 1. Check for the Content Div
    const contentDiv = Array.from(document.querySelectorAll('label'))
    .find(l => l.textContent.includes('Current text'))
    ?.parentElement.querySelector('div.content');
    if (!contentDiv) {
        console.error("FAILED: .form-row div.content not found");
        return alert("Content div not found.");
    }
    const htmlData = contentDiv.textContent.trim();
    console.log("Checkpoint 1: HTML Scraped. Length:", htmlData.length);

    // 2. Collect Existing Rules (Careful Scoping)
    const existingRules = [];
    const rows = document.querySelectorAll('.job_strip_list_row');
    console.log("Checkpoint 2: Found Rows:", rows.length);
    
    rows.forEach((row, index) => {
        try {
            const startInput = row.querySelector('input[name*="[start_at]"]');
            const endInput = row.querySelector('input[name*="[end_at]"]');
            
            if (startInput && endInput) {
                const startVal = startInput.value.trim();
                const endVal = endInput.value.trim();
                if (startVal && endVal) {
                    existingRules.push({ start: startVal, end: endVal });
                }
            }
        } catch (e) {
            console.warn(`Row ${index} skip: ${e.message}`);
        }
    });
    console.log("Checkpoint 3: Existing Rules found:", existingRules.length);

    // 3. Send to Server
    try {
        console.log("Checkpoint 4: Attempting Fetch to https://rule.maruf.biz");
        const response = await fetch('https://rule.maruf.biz', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            mode: 'cors', // Explicitly allow CORS
            body: JSON.stringify({ 
                html: htmlData,
                existing_rules: existingRules 
            })
        });

        if (!response.ok) throw new Error(`Server returned ${response.status}`);
        const rules = await response.json();
        console.log("Checkpoint 5: Server Response:", rules);

        // 4. Clear and Refill
        rows.forEach(row => {
            const s = row.querySelector('input[name*="[start_at]"]');
            const e = row.querySelector('input[name*="[end_at]"]');
            if(s) s.value = "";
            if(e) e.value = "";
            row.style.display = 'none'; 
        });

        rules.forEach((rule, i) => {
            if (i < rows.length) {
                const row = rows[i];
                const s = row.querySelector('input[name*="[start_at]"]');
                const e = row.querySelector('input[name*="[end_at]"]');
                if(s) s.value = rule.start;
                if(e) e.value = rule.end;
                row.style.display = 'block';
            }
        });
        console.log("--- Addon Success ---");

    } catch (e) {
        console.error("FETCH ERROR:", e);
        alert("Connection failed. Check F12 console for errors.");
    }
})();