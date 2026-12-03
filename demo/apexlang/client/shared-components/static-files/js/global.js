/* Function to align and center properly a Sticky Region, based on the page body container */
function alignStickyRegion() {

  const content = document.querySelector('.t-Body-contentInner');
  const stickyRegion = document.querySelector('.ea-sticky--bottom');  

  // Only proceed if stickyRegion exists
  if (stickyRegion) {  
    // Do nothing if screen is too small, global.css already handles this case
  /*  if (window.innerWidth < 641) {
        stickyRegion.style.removeProperty('padding-right');
        return;
    } */
  }

  if (content && stickyRegion) {
    const rect = content.getBoundingClientRect();
    margin = rect.left;
    stickyRegion.style.setProperty(
      'padding-right',
      `calc(2 * var(--ut-body-content-padding-x) + 20px + ${margin * 2}px)`
    );
    stickyRegion.style.setProperty(
      'padding-left',
      `20px`
    );
  }
}

apex.jQuery( document ).ready( function() {

    // Run the StickyRegion code on load or resize
    //window.addEventListener('load', alignStickyRegion);
    //window.addEventListener('resize', alignStickyRegion);

    // Action to open search settings
    apex.actions.add( {
        name: 'open-settings',
        label: 'Open Settings',
        action: function( event, focusElement, args ) {
            //const category = args?.category;
            //apex.items.P0_SEARCH.setValue( category );
            apex.theme.openRegion( 'SettingsDrawer' );
            apex.jQuery( '.t-DialogRegion-bodyWrapperOut' ).scrollTop( 0 );
        }
    } );

} );

apex.jQuery(function ($) {
  var b64 = $v('P0_USER_PROFILE_IMAGE');
  if (b64) {
    $('#user_avatar_img').attr('src', b64);
  }
});

/* Remove the link from the app logo in the Navigation bar */
$(".t-Header-logo a").removeAttr("href");