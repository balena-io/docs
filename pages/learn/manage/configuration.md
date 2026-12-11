---
title: Configuration
---

# Configuration

Variables on the configuration page allow you to provide runtime configuration to the host OS and supervisor. These variables all begin with `BALENA_` or `RESIN_`. Beginning with supervisor v7.0.0, a number of them appear automatically in your dashboard when your device is provisioned.

Configuration can be managed at both the fleet and device level.

{% hint style="warning" %}
Configuration defined in the dashboard will not apply to devices in [local mode](../develop/local-mode.md).
{% endhint %}

## Variable list

Aside from [variables](variables.md), you can also configure device behavior with Supervisor or device type specific variables.

For a complete list of valid configuration variables that can be configured, check the [configuration list](../../reference/supervisor/configuration-list/).

## Fleet configuration management

Configuration defined at the fleet level controls the behavior of any devices running in that fleet unless it is overridden with device configuration of the same name. If you want to change the default value for any of the pre-populated configuration, make sure you are in the _Configuration_ tab on the fleet, then click _activate_ for the variable you wish to define:

<figure><img src="../../.gitbook/assets/activate_default_config.webp" alt=""><figcaption></figcaption></figure>

After activating, the variable will be populated with the default value. Variables that can be enabled or disabled can be switched with the provided toggles. Other values can be edited by clicking the small edit (pencil) icon. To remove the fleet wide configuration, and reset it to its default value, click the delete (trash can) icon.

If you have already defined configuration at the device level, they will appear in a list below your fleet wide configuration. You can easily apply a device value to the entire fleet by clicking _Define fleet-wide_:

<figure><img src="../../.gitbook/assets/define_app_wide.webp" alt=""><figcaption></figcaption></figure>

In order to delete device level overrides of a fleet wide configuration, click the "overrides" button in the list to delete device configuration for specific devices and enforce fleet wide configuration back on those device.

<figure><img src="../../.gitbook/assets/override_config.webp" alt=""><figcaption></figcaption></figure>

## Device configuration management

Device configuration defines the behavior of a single device. If both the fleet and the device have configuration of the same name, the code on the device will use the value given in the device configuration. In other words, device level configuration redefines (or overrides) fleet wide configuration.

The device level configuration list includes the pre-populated default values. Variables that can be enabled or disabled can be easily switched with the provided toggles. Other values can be edited by clicking the small edit (pencil) icon.

<figure><img src="../../.gitbook/assets/device_config_variables.webp" alt=""><figcaption></figcaption></figure>

Clicking the small edit (pencil) icon will pop up a small dialog for editing the value:

<figure><img src="../../.gitbook/assets/edit_device_config.webp" alt=""><figcaption></figcaption></figure>

To remove the device level configuration, and reset it to its default value, click the delete (trash can) icon.

## Overriding the splash screen

To replace the balena logo with your custom splash logo, go to your Fleet or Device `Configuration` page and find the configuration for `Define the PNG image to be used for the boot splash screen. Only supported by supervisor versions >= v12.3.0.`. Click `activate` to upload your image.

<figure><img src="../../.gitbook/assets/override_splash_screen_config.webp" alt=""><figcaption></figcaption></figure>

## Adding custom configuration

The custom configuration section can be used to modify configuration options beyond the ones pre-populated for your device using the balenaCloud dashboard. Examples include, [modifying config.txt using configuration variables](../../reference/os/advanced.md#modifying-config.txt-using-configuration-variables) for Raspberry Pi devices.

To define custom fleet wide configuration, scroll past the automatically populated options, then click the _Add custom configuration_ button in the lower-right corner:

<figure><img src="../../.gitbook/assets/add_fleet_configuration.webp" alt=""><figcaption></figcaption></figure>

A dialog pops up giving you the option to define a name and value (remember, all config variable names must begin with `BALENA_` or `RESIN_`). Click _Add_ to apply:

<figure><img src="../../.gitbook/assets/variable_editor_config.webp" alt=""><figcaption></figcaption></figure>

Adding custom device configuration is similar to adding custom fleet configuration. You can override the value of custom fleet configuration by clicking _override_ inside device configuration. This will pop up the variable editing dialog, where you can change the value:

<figure><img src="../../.gitbook/assets/add_device_custom_variable.webp" alt=""><figcaption></figcaption></figure>

{% hint style="info" %}
In addition to the dashboard, configurations can also be managed programmatically via the:

{% tabs %}
{% tab title="API" %}
* [Create a configuration variable for a fleet](../../reference/api/resources/fleet_config_variable.md#create-a-fleet-config-variable)
* [Update a configuration variable for a fleet](../../reference/api/resources/fleet_config_variable.md#update-a-fleet-environment-variable)
* [Remove a configuration variable from a fleet](../../reference/api/resources/fleet_config_variable.md#remove-a-fleet-config-variable)
* [Create configuration variable for a device](../../reference/api/resources/device_config_variable.md#create-a-device-config-variable)
* [Update a configuration variable for a device](../../reference/api/resources/device_config_variable.md#update-a-device-config-variable)
* [Remove a configuration variable from a device](../../reference/api/resources/device_config_variable.md#remove-a-device-config-variable)
{% endtab %}

{% tab title="Node SDK" %}
* [Create or update a configuration variable for a fleet](../../external-docs/sdk/node-sdk/latest/models/application.md#set-1)
* [Remove a configuration variable from a fleet](../../external-docs/sdk/node-sdk/latest/models/application.md#remove-2)
* [Create or update a configuration variable for a device](../../external-docs/sdk/node-sdk/latest/models/device.md#set)
* [Remove a configuration variable from a device](../../external-docs/sdk/node-sdk/latest/models/device.md#remove-1)
{% endtab %}

{% tab title="Python SDK" %}
* [Create or update a configuration variable for a fleet](../../external-docs/sdk/python-sdk/latest.md#set-1)
* [Remove a configuration variable from a fleet](../../external-docs/sdk/python-sdk/latest.md#remove-2)
* [Create or update a configuration variable for a device](../../external-docs/sdk/python-sdk/latest.md#set-5)
* [Remove a configuration variable from a device](../../external-docs/sdk/python-sdk/latest.md#remove-8)
{% endtab %}

{% tab title="CLI" %}
* [Create or update a configuration or environment variable for a fleet or device](../../external-docs/balena-cli/v25.3.3.md#env-set)
* [Remove a configuration or environment variable from a fleet or device](../../external-docs/balena-cli/v25.3.3.md#env-rm)
{% endtab %}
{% endtabs %}
{% endhint %}
