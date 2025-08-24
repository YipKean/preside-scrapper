# Forms system

> Source: https://docs.preside.org/devguides/presideforms.html

# Forms system

*   [Home](index.html)
*   [Developer guides](devguides.html)
*   Forms system

[](https://github.com/pixl8/Preside-Documentation/blob/master/docs/02.devguides/29.presideforms/page.md "Improve the docs")

## Introduction

Preside provides a built-in forms system which allows you to define user-input forms that can be used throughout the admin and in your application's front-end.

Forms are defined using xml files that live under a `/forms` directory. A typical form definition file will look like this:

<?xml version="1.0" encoding="UTF-8"?>
<form i18nBaseUri="form.my-form:"\>
    <tab id="basic" sortorder="10"\>
        <fieldset id="basic" sortorder="10"\>
            <field binding="my\_obj.my\_field"      sortorder="10" />
            <field binding="my\_obj.another\_field" sortorder="20" />
        </fieldset>
    </tab>
    <tab id="advanced" sortorder="20" permissionkey="advancedsettings.edit"\>
        <fieldset id="advanced" sortorder="10"\>
            <field binding="my\_obj.advanced\_option" sortorder="10" />
        </fieldset>
    </tab>
</form>

An example admin render of a form with multiple tabs and fields might look like this:

![Screenshot showing example of a rendered form in the admin](images/screenshots/formExample.png)

### Referencing forms

Forms are referenced relative to their location under the `/forms` directory of either your application or extension. Slashes in the relative path are replaced with dots (`.`) and the file extension is removed. For example:

// form definition location:
/application/forms/eventsmanager/create.event.xml

// form ID
"eventsmanager.create.event"

// example usage
var formData \= event.getCollectionForForm( "eventsmanager.create.event" );

## Further reading

*   [Anatomy of a Preside form definition file](devguides/presideforms/anatomy.html)
*   [Preside form controls](devguides/presideforms/controls.html)
*   [Preside form definitions and i18n](devguides/presideforms/i18n.html)
*   [Rendering Preside form definitions](devguides/presideforms/rendering.html)
*   [Processing Preside form definitions](devguides/presideforms/processing.html)
*   [Preside form validation](devguides/presideforms/validation.html)
*   [Merging Preside form definitions](devguides/presideforms/merging.html)
*   [Dynamically generating Preside form definitions](devguides/presideforms/dynamic.html)
*   [Restricting Preside form elements by feature](devguides/presideforms/features.html)
*   [Restricting Preside form elements by permission key](devguides/presideforms/permissioning.html)
*   [Reference: System form definitions](reference/systemforms.html)
*   [Reference: System form controls](reference/systemformcontrols.html)

Warning

The Preside forms system is not to be confused with the [Preside Form builder](devguides/formbuilder.html). The form builder is a system in which content editors can produce dynamically configured forms and insert them into content pages. The Preside Forms system is a system of programatically defining forms that can be used either in the admin interface or hard wired into the application's front end interfaces.
