# Editable system settings

> Source: https://docs.preside.org/devguides/editablesystemsettings.html

# Editable system settings

*   [Home](index.html)
*   [Developer guides](devguides.html)
*   Editable system settings

[](https://github.com/pixl8/Preside-Documentation/blob/master/docs/02.devguides/11.editablesystemsettings/page.md "Improve the docs")

## Overview

Editable system settings are settings that effect the working of your entire system and that are editable through the CMS admin GUI.

They are stored against a single data object, `system_config`, and are organised into categories.

![Screenshot showing system settings with two categories, ](images/screenshots/system_settings_menu.png)

## Categories

A category groups configuration options into a single form. To define a new category, you must:

1.  Create a new form layout file at `/forms/system-config/my-category.xml`. For example:

<?xml version="1.0" encoding="UTF-8"?>
<form>
    <tab>
        <fieldset>
            <field name="hipchat\_api\_key"               control="textinput"   required="true" label="system-config.hipchat-settings:api\_key.label" maxLength="50" />
            <field name="hipchat\_room\_name"             control="textinput"   required="true" label="system-config.hipchat-settings:room\_name.label" maxLength="50" />
            <field name="hipchat\_use\_html\_notification" control="yesNoSwitch" required="true" label="system-config.hipchat-settings:use\_html\_notification.label" />
        </fieldset>
    </tab>
</form>

1.  Create an i18n resource bundle file at `/i18n/system-config/my-category.properties`. This should at least contain `name`, `description` and `iconClass` properties to describe the category. For example:

name\=Hipchat integration
description\=Configure notifications from Preside into your Hipchat rooms
iconClass\=fa-comment

api\_key.label\=API Key
room\_name.label\=Room name
use\_html\_notification.label\=Use HTML notifications

## Multiple sites & custom tenancy

As of Preside 10.7.0, if you have multiple sites, each configuration form can now be configured globally and then per-site if you wish to override global defaults in a particular site.

As of Preside **10.13.0**, this behaviour can be overwritten in two ways:

1.  Disable site tenancy altogether
2.  Specify an alternative tenant (see [Configuring data tenancy](devguides/datatenancy.html))

### Disabling site tenancy for a category

Disabling site tenancy for a system configuration category can be done by adding a `noTenancy="true"` attribute to the configuration form xml:

<?xml version="1.0" encoding="UTF-8"?>
<form i18nBaseUri="system-config.my\_category:" noTenancy="true"\>
    <tab id="default"\>
        <fieldset id="default" sortorder="10"\>
            <field name="my\_setting" />
        </fieldset>
    </tab>
</form>

### Using a custom tenancy

Custom tenancy (see [Configuring data tenancy](devguides/datatenancy.html)) allows automatic filtering of data based on some configured current request record. As of **10.13.0**, you can specify a custom tenant for any configuration form by adding a `tenancy="my_custom_tenant"` attribute to your setting category's xml form.

For example, if you had defined a special `account` tenancy, you could add this to your settings form:

<?xml version="1.0" encoding="UTF-8"?>
<form i18nBaseUri="system-config.my\_category:" tenancy="account"\>
    <tab id="default"\>
        <fieldset id="default" sortorder="10"\>
            <field  />
        </fieldset>
    </tab>
</form>

This would result in admin users being able to supply a global set of default settings for your category and then being able to override the settings for each `account` tenant.

## Retrieving settings

### From handlers and views

Settings can be retrieved from within your handlers and views with the `getSystemSetting()` method. For example:

function myHandler( event, rc, prc ) {
    prc.hipchatApiKey \= getSystemSetting(
          category \= "hipchat-integration"
        , setting  \= "hipchat\_api\_key"
        , default  \= "someDefaultApiKey"
    );
}

### From within your service layer

#### Preside Super Class

The preferred method of retrieving settings through the service layer is through use of the [$getPresideSetting()](reference/api/presidesuperclass/$getpresidesetting.html) and [$getPresideCategorySettings()](reference/api/presidesuperclass/$getpresidecategorysettings.html) methods that can be injected into your service as part of the [Preside Super Class](reference/api/presidesuperclass.html) (see [Using the super class](devguides/presidesuperclass.html)). For example:

/\*\*
 \* presideService
 \*
 \*/
component {

    public void function doSomething() {
        var settings    \= $getPresideCategorySettings( category\="email" );
        var emailServer \= $getPresideSetting( category\="email", setting\="server", default\="127.0.0.1" );
    }

}

#### Wirebox

Settings can alternatively be injected into your service layer components using the Preside custom WireBox DSL. For example:

component {
    property name\="hipchatApiKey" inject\="presidecms:systemsetting:hipchat-integration.hipchat\_api\_key";

    ...
}

Warning

If you inject settings this way into a singleton, any changes to the settings through the admin will not be reflected in your service object until it is reinstantiated (i.e. a full application reload). In this case, you may wish to use the method described below.

You can also inject the [System configuration service](reference/api/systemconfigurationservice.html) object itself into your services and use its [getSetting()](reference/api/systemconfigurationservice/getsetting.html) method directly. For example:

component {
    property name\="systemConfigurationService" inject\="systemConfigurationService";

    ...

    private string function \_getApiKey() {
        return systemConfigurationService.getSetting(
              category \= "hipchat-integration"
            , setting  \= "hipchat\_api\_key"
            , default  \= "nokeyselected"
        );
    }
}

## Interceptors and custom validation

When you save the settings through the admin UI, two interception points are raised, `preSaveSystemConfig` and `postSaveSystemConfig`. These events allow your systems to perform custom validation and any other logic your need to perform once a category's settings have been saved.

Tip

See the [ColdBox Interceptors documentation](https://coldbox.ortusbooks.com/the-basics/interceptors) for in depth instructions on setting up interceptors.

Both interception points receive `category` and `configuration` arguments in the `interceptData` struct and, in addition, the `preSaveSystemConfig` interception point receives a `validationResult` object with which to record any custom validation (see [Validation result](reference/api/validationresult.html)).

For example, the core email settings form uses an interceptor to validate the email server configuration:

component extends\="coldbox.system.Interceptor" {

    property name\="emailService" inject\="delayedInjector:emailService";

// PUBLIC
    public void function configure() {}

    public void function preSaveSystemConfig( event, interceptData ) {
        // interception point data
        var category         \= interceptData.category         ?: "";
        var configuration    \= interceptData.configuration    ?: {};
        var validationResult \= interceptData.validationResult ?: "";

        // check that we are the email category and that the
        // form contains all the server configuration variables
        // we need to check
        if ( category \== "email" && configuration.keyExists( "server" ) && configuration.keyExists( "port" ) && configuration.keyExists( "username" ) && configuration.keyExists( "password" ) && !IsSimpleValue( validationResult ) ) {

            var errorMessage \= emailService.validateConnectionSettings(
                  host     \= configuration.server
                , port     \= configuration.port
                , username \= configuration.username
                , password \= configuration.password
            );

            if ( Len( Trim( errorMessage ) ) ) {
                if ( errorMessage \== "authentication failure" ) {
                    // adding an error to the validation result with a
                    // translatable error message
                    validationResult.addError( "username", "system-config.email:validation.server.authentication.failure" );
                } else {
                    // adding an error to the validation result with a
                    // translatable error message
                    validationResult.addError( "server", "system-config.email:validation.server.details.invalid", \[ errorMessage \] );
                }
            }
        }
    }
}
