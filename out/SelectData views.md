# SelectData views

> Source: https://docs.preside.org/devguides/selectDataViews.html

# SelectData views

*   [Home](index.html)
*   [Developer guides](devguides.html)
*   SelectData views

[](https://github.com/pixl8/Preside-Documentation/blob/master/docs/02.devguides/48.selectDataViews/page.md "Improve the docs")

## Overview

**SelectData Views** are synonymous with SQL Views but for the [Preside Data Objects system](devguides/dataobjects.html). In a nutshell, a SelectData view is a saved set of arguments that can be sent to the [selectData()](reference/api/presideobjectservice/selectdata.html) method.

**SelectData Views** were introduced in Preside **10.11.0**.

## Defining a view

**SelectData Views** are defined by implementing a convention based Coldbox handler action: `selectDataViews.{viewName}`. The handler must return a `struct` of arguments to be sent to `selectData()`. For example, the following handler CFC defines two simple views, `activeBlogPosts` and `inactiveBlogPosts`:

// /handlers/SelectDataViews.cfc
component {

    private struct function activeBlogPosts( event, rc, prc ) {
        return {
              objectName   \= "blog\_post"
            , filter       \= { active \= true }
            , selectFields \= \[ "id", "title", "category" \]
        };
    }

    private struct function inactiveBlogPosts( event, rc, prc ) {
        return {
              objectName \= "blog\_post"
            , filter     \= { active \= false }
        };
    }

}

## Using views

### Direct queries

You can directly query a view with the [selectView()](reference/api/presideobjectservice/selectview.html) method. For instance:

var activeBlogPosts \= presideObjectService.selectView( "activeBlogPosts" );

### Relationship properties

You can also reference views from preside object properties using `relationship="select-data-view" relatedTo="nameOfview"`. The following Preside Object definition is for a `blog_category` object. It has a `one-to-many` relationship with the `blog_post` object and we can now create a relationship to the two views we defined above.

Furthermore, these relationships can be used in things like formula fields that can be used in data exports and data manager tables:

/\*\*
 \* @datamanagerGroup Blogs
 \* @datamanagerGridFields label,active\_post\_count,inactive\_post\_count
 \*
 \*/
component {
    property name\="active\_posts"   relationship\="select-data-view" relatedto\="activeBlogPosts"   relationshipKey\="category";
    property name\="inactive\_posts" relationship\="select-data-view" relatedto\="inactiveBlogPosts" relationshipKey\="category";

    property name\="active\_post\_count"   formula\="count( ${prefix}active\_posts.id )"   type\="numeric";
    property name\="inactive\_post\_count" formula\="count( ${prefix}inactive\_posts.id )" type\="numeric";
}
