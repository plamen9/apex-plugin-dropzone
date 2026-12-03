(function () {
	'use strict';

// enabling toggles on the Insurance Conditions
// ############################################

	function toggleConditions(e) {
        const container = e.currentTarget;
        if (!container) return;

        // Find the icon within the container
        const icon = container.querySelector('.t-Icon.fa.collapsible');
        if (!icon) return;

        // Prefer the immediate next sibling; fallback to nearest match.
        let desc = container.nextElementSibling;
        if (!desc || !desc.classList.contains('ea-conditions-desc')) {
            desc = container.parentElement && container.parentElement.querySelector('.ea-conditions-desc');
        }
        if (!desc) return;

        const willExpand = desc.hidden || desc.getAttribute('aria-hidden') === 'true';

        desc.hidden = !willExpand ? true : false;
        desc.setAttribute('aria-hidden', String(!willExpand ? true : false));

        icon.classList.toggle('fa-chevron-down', !willExpand);
        icon.classList.toggle('fa-chevron-up', willExpand);
        icon.setAttribute('aria-expanded', String(willExpand));
        
        // Update container's aria-expanded as well
        container.setAttribute('aria-expanded', String(willExpand));
    }

	function initInsuranceConditionsToggle(root = document) {
		// Default collapsed
		root.querySelectorAll('.ea-conditions-desc').forEach(desc => {
			desc.hidden = true;
			desc.setAttribute('aria-hidden', 'true');
		});

		// Bind click + keyboard to the entire container div instead of just the icon
		root.querySelectorAll('.ea-policy_details_key_value.ea_policy_invoice-conditions').forEach(container => {
			// Skip if already initialized
			if (container.hasAttribute('data-conditions-toggle-init')) return;
			container.setAttribute('data-conditions-toggle-init', 'true');

			// Make container interactive
			container.setAttribute('role', 'button');
			container.setAttribute('tabindex', '0');
			container.setAttribute('aria-expanded', 'false');
			container.style.cursor = 'pointer'; // Visual feedback

			// Set up the icon inside
			const icon = container.querySelector('.t-Icon.fa.collapsible');
			if (icon) {
				icon.classList.add('fa-chevron-down');
				icon.classList.remove('fa-chevron-up');
				icon.setAttribute('aria-expanded', 'false');
			}

			// Bind events to the container
			container.addEventListener('click', toggleConditions);
			container.addEventListener('keydown', ev => {
				if (ev.key === 'Enter' || ev.key === ' ') {
					ev.preventDefault();
					toggleConditions({ currentTarget: container });
				}
			});
		});
	}

    // enabling toggles on the Insurance Coverages (collapse/expand entire coverage)
    // ############################################
    function toggleInsuranceCoverages(e) {
        // Use the header as the trigger (works even if the click originated on a child)
        const header = e.currentTarget.closest('.ea-CardView-header') || e.currentTarget;

        // Find the card container that holds both the header and body
        const cardContainer = header.closest('.ea_policy_details_insurance_tc');
        if (!cardContainer) return;

        // Find the CardView body that contains the insurance sections
        const cardBody = cardContainer.querySelector('.ea-CardView-body');
        if (!cardBody) return;

        // Find the insurance section within the body
        const insuranceSection = cardBody.querySelector('.ea-policy__sections.ea_policy-insurance--coverage');
        if (!insuranceSection) return;

        const willExpand = insuranceSection.hidden || insuranceSection.style.display === 'none';

        // Toggle visibility
        if (willExpand) {
            insuranceSection.hidden = false;
            insuranceSection.style.display = '';
        } else {
            insuranceSection.hidden = true;
        }

        // Toggle ONLY the chevron inside the header
        const chevron = header.querySelector('.t-Icon.fa');
        if (chevron) {
            chevron.classList.toggle('fa-chevron-down', !willExpand);
            chevron.classList.toggle('fa-chevron-up', willExpand);
            // Optional: keep its ARIA in sync too
            chevron.setAttribute('aria-expanded', String(willExpand));
        }

        // ARIA on the header trigger
        header.setAttribute('aria-expanded', String(willExpand));
    }

    function initInsuranceCoveragesToggle(root = document) {
        // Make the whole header the trigger. We select headers within the card container
        // and ensure they actually contain the chevron area.
        root.querySelectorAll('.ea_policy_details_insurance_tc .ea-CardView-header').forEach(header => {
            if (!header.querySelector('.ea_policy-insurance--collapsible .t-Icon.fa')) return; // no chevron, skip

            // Skip if already initialized
            if (header.hasAttribute('data-insurance-toggle-init')) return;
            header.setAttribute('data-insurance-toggle-init', 'true');

            // Make header interactive
            header.setAttribute('role', 'button');
            header.setAttribute('tabindex', '0');
            header.setAttribute('aria-expanded', 'false');
            header.style.cursor = 'pointer'; // Visual feedback

            // Ensure the chevron inside the header starts as "down"
            const chevron = header.querySelector('.t-Icon.fa');
            if (chevron) {
                chevron.classList.add('fa-chevron-down');
                chevron.classList.remove('fa-chevron-up');
                chevron.setAttribute('aria-expanded', 'false');
            }

            // Default collapsed - find and hide the insurance section for this card
            const cardContainer = header.closest('.ea_policy_details_insurance_tc');
            if (cardContainer) {
                const cardBody = cardContainer.querySelector('.ea-CardView-body');
                const insuranceSection = cardBody && cardBody.querySelector('.ea-policy__sections.ea_policy-insurance--coverage');
                if (insuranceSection) {
                    insuranceSection.hidden = true;
                }
            }

            // Bind events
            header.addEventListener('click', toggleInsuranceCoverages);
            header.addEventListener('keydown', ev => {
                if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    toggleInsuranceCoverages({ currentTarget: header });
                }
            });
        });
    }

	window.initInsuranceConditionsToggle = initInsuranceConditionsToggle;
    window.initInsuranceCoveragesToggle = initInsuranceCoveragesToggle;

}());

// This part is now executed on page load - JS (page 10002)
/* apex.jQuery( apex.gPageContext$ ).on( "apexreadyend", function( e ) {
   //setTimeout(() => {
        initInsuranceConditionsToggle(); // Initialize toggles for the entire document
        initInsuranceCoveragesToggle(); // Initialize toggles for the coverage document
    //}, 3000); // 3-second delay
} ); */