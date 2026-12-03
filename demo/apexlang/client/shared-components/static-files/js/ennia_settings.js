//initInsuranceConditionsToggle(); // Initialize toggles for the entire document
//initSettingsToggle(); // Initialize toggles for Settings master regions
/*
(function () {
	'use strict';

// enabling toggles on Settings
// ############################################

	function toggleSettings(e) {
		const icon = e.currentTarget;
		const container = icon.closest('.ea-home-cards--master');
		if (!container) return;

		// Prefer the immediate next sibling; fallback to nearest match.
		let desc = container.nextElementSibling;
		if (!desc || !desc.classList.contains('ea-collapsible')) {
			desc = container.parentElement && container.parentElement.querySelector('.ea-collapsible');
		}
		if (!desc) return;

		const willExpand = desc.hidden || desc.getAttribute('aria-hidden') === 'true';

		desc.hidden = !willExpand ? true : false;
		desc.setAttribute('aria-hidden', String(!willExpand ? true : false));

		icon.classList.toggle('fa-chevron-down', !willExpand);
		icon.classList.toggle('fa-chevron-up', willExpand);
		icon.setAttribute('aria-expanded', String(willExpand));
	}

	function initSettingsToggle(root = document) {
		// Default collapsed
		root.querySelectorAll('.ea-home-cards--detail').forEach(desc => {
			desc.hidden = true;
			desc.setAttribute('aria-hidden', 'true');
		});

		// Bind click + keyboard
		root.querySelectorAll('.ea-home-cards--master .ea-collapsible').forEach(icon => {
			icon.classList.add('fa-chevron-down');
			icon.classList.remove('fa-chevron-up');
			icon.setAttribute('role', 'button');
			icon.setAttribute('tabindex', '0');
			icon.setAttribute('aria-expanded', 'false');

			icon.addEventListener('click', toggleSettings);
			icon.addEventListener('keydown', ev => {
				if (ev.key === 'Enter' || ev.key === ' ') {
					ev.preventDefault();
					toggleSettings({ currentTarget: icon });
				}
			});
		});
	}

	window.initSettingsToggle = initSettingsToggle;

}());  */

// This part is now executed on page load - JS (page 10002)
/* apex.jQuery( apex.gPageContext$ ).on( "apexreadyend", function( e ) {
   //setTimeout(() => {
        initSettingsToggle(); // Initialize toggles for the entire document
    //}, 3000); // 3-second delay
} ); */

(function () {
    'use strict';

    // enabling toggles on Settings
    // ############################################

    function toggleSettings(e) {
        const icon = e.currentTarget; // this is the UL trigger (we won't add FA classes here)
        const container = icon.closest('.ea-home-cards--master');
        if (!container) return;

        // Find the nested detail inside the same master (minimal change)
        let desc = container.querySelector('.ea-home-cards--detail');
        if (!desc) return;

        // Consider .u-hidden too
        const willExpand = desc.hidden || desc.getAttribute('aria-hidden') === 'true' || desc.classList.contains('u-hidden');

        // Toggle visibility + ARIA + strong hide class
        desc.hidden = !willExpand ? true : false;
        desc.setAttribute('aria-hidden', String(!willExpand ? true : false));
        desc.classList.toggle('u-hidden', !willExpand);

        // Change ONLY the chevron inside the master (NOT the UL)
        const chevron = container.querySelector('.a-CardView-badge.ea-card-badge--no-text');
        if (chevron) {
            chevron.classList.toggle('fa-chevron-down', !willExpand); // down when collapsed
            chevron.classList.toggle('fa-chevron-up', willExpand);    // up when expanded
        }

        // ARIA on the trigger
        icon.setAttribute('aria-expanded', String(willExpand));
    }

    function initSettingsToggle(root = document, collapsed = true) {
        // Default state based on parameter
        root.querySelectorAll('.ea-home-cards--detail').forEach(desc => {
            desc.hidden = collapsed;
            desc.setAttribute('aria-hidden', String(collapsed));
            desc.classList.toggle('u-hidden', collapsed);
        });

        // Bind click + keyboard
        root.querySelectorAll('.ea-home-cards--master .ea-collapsible').forEach(icon => {
            icon.setAttribute('role', 'button');
            icon.setAttribute('tabindex', '0');
            icon.setAttribute('aria-expanded', String(!collapsed));

            const container = icon.closest('.ea-home-cards--master');
            if (container) {
                const chevron = container.querySelector('.a-CardView-badge.ea-card-badge--no-text');
                if (chevron) {
                    chevron.classList.toggle('fa-chevron-down', collapsed);
                    chevron.classList.toggle('fa-chevron-up', !collapsed);
                }
            }

            icon.addEventListener('click', toggleSettings);
            icon.addEventListener('keydown', ev => {
                if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    toggleSettings({ currentTarget: icon });
                }
            });
        });
    }

    window.initSettingsToggle = initSettingsToggle;

}());