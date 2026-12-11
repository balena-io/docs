# OS Profiles

OS Profiles provide additional functionality to balenaOS devices that previously required a custom-built version of the OS. A profile is a combination of one or more “OS blocks” which overlay one another to provide specific functionality to a device’s application.

### Enabling an OS Profile

In the balenaCloud dashboard, navigate to your fleet and click the OS Profiles link in the left menu.<br>

<figure><img src="../../.gitbook/assets/fleet-menu-profiles.jpg" alt=""><figcaption></figcaption></figure>

You'll then see a list of OS Profiles that are available for the device type and OS version of the devices in your fleet. The list will be grouped by device type, and you may need to scroll down to see all of the available profiles.

<figure><img src="../../.gitbook/assets/fleet-os-profiles.jpg" alt=""><figcaption></figcaption></figure>

If some profiles are not available, you can click the toggle switch at the top of the page to show profiles that are currently unavailable, along with information about what the requirements are to enable them. You can even enable "unavailable" profiles on this page and they will become enabled when your devices meet the listed requirement(s).

To enable one or more profiles for your fleet's devices, simply click the “Inactive” switch to change the profile to “Active.” Profiles that have had their active/inactive status changed but not yet saved will have a purple outline and a small dot in the upper right.

<figure><img src="../../.gitbook/assets/fleet-status-change.png" alt=""><figcaption></figcaption></figure>

Be sure to click "Apply all" at the bottom of the page to save your changes.

![](../../.gitbook/assets/activate-profile.webp)

After clicking "Apply All" you'll be asked if you want to proceed with your changes or cancel.

Note that some profiles will trigger a reboot of your devices when enabled. These profiles will be labeled as such.

Available profiles also have a button that allow you to view a list of devices that can run the profile.

<figure><img src="../../.gitbook/assets/devices-available.jpg" alt=""><figcaption></figcaption></figure>

#### Overrides

Enabling or disabling profiles at the fleet level applies to all devices in the fleet, but you can override this setting for specific devices. To override the fleet value, navigate to the device's page and select the "OS Profiles" button from the left menu. There you'll see a list of the profiles available for your device. The status shows "(inherited)" next to profiles that have their active/inactive status set at the fleet level.

<figure><img src="../../.gitbook/assets/device-os-profiles.jpg" alt=""><figcaption></figcaption></figure>



<figure><img src="../../.gitbook/assets/inherited-profile (1).jpg" alt=""><figcaption></figcaption></figure>

If you change the active status of an inherited profile setting, you are creating an "override." To complete your selection, click the "Apply all" button at the bottom of the page, and acknowledge the confirmation message.

<figure><img src="../../.gitbook/assets/confirm-override.jpg" alt=""><figcaption></figcaption></figure>

When a profile for a device is not showing as "(inherited)", it will ignore the fleet status setting and use the device setting instead.&#x20;

To remove an override, you can also click the small trash icon next to the switch. You'll still need to click "Apply all" to save your change.

<figure><img src="../../.gitbook/assets/trash-override.jpg" alt=""><figcaption></figcaption></figure>

When you view the fleet's OS Profiles page, any device overrides in that fleet will be identified by a chip.

<figure><img src="../../.gitbook/assets/override-callout.jpg" alt=""><figcaption></figcaption></figure>

You can click on the "OVERRIDES" chip to see a list of the overridden devices, and optionally remove the overrides.

<figure><img src="../../.gitbook/assets/devices-overidden.jpg" alt=""><figcaption></figcaption></figure>

### Profile information

As mentioned previously, profiles are available on a per device type/per OS version basis. To learn more about the profiles available for a particular device type, click on the OS version link of a device of that type in one of your fleets.

<figure><img src="../../.gitbook/assets/select-os-link.png" alt=""><figcaption></figcaption></figure>

That link will take you to the OS release's summary page where you can see the OS Profiles that are available for this release, including the individual OS Blocks that comprise those profiles, as well as their file size.

<figure><img src="../../.gitbook/assets/OS profiles release.png" alt=""><figcaption></figcaption></figure>



To see a description of all the profiles available for the displayed device type, click on the device type in the upper left which will display the OS's summary, then click "OS Profiles" on the left side menu.

<figure><img src="../../.gitbook/assets/device-os-profiles-all.jpg" alt=""><figcaption></figcaption></figure>

If you click on the "Releases" tab in the left menu as seen above, you'll see a list of all OS versions for that device type. You can then click on a particular OS version to see the OS Profile/OS Block information for that particular OS release.
