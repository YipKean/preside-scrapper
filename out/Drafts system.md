# Drafts system

> Source: https://docs.preside.org/devguides/drafts.html

# Drafts system

*   [Home](index.html)
*   [Developer guides](devguides.html)
*   Drafts system

[](https://github.com/pixl8/Preside-Documentation/blob/master/docs/02.devguides/35.drafts/page.md "Improve the docs")

As of Preside 10.7.0, the core versioning system also supports draft changes to records. The site tree will automatically have this feature activated whereas data manager objects will need the feature activated should you wish to use it.

To activate drafts in an object managed in the Data manager, you must annotate your object with the `datamanagerAllowDrafts` attribute (it defaults to `false`). For example:

/\*\*
 \* @labelfield             name
 \* @dataManagerGroup       widget
 \* @datamanagerAllowDrafts true
 \*/
component {
    property name\="name"         type\="string" dbtype\="varchar" required\="true";
    property name\="job\_title"    type\="string" dbtype\="varchar";
    property name\="biography"    type\="string" dbtype\="text";
    property name\="organisation" type\="string" dbtype\="varchar";

    property name\="image" relationship\="many-to-one" relatedTo\="asset" allowedtypes\="image";
}
