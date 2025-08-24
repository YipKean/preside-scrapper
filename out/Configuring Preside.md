# Configuring Preside

> Source: https://docs.preside.org/devguides/config.html

# Configuring Preside

*   [Home](index.html)
*   [Developer guides](devguides.html)
*   Configuring Preside

[](https://github.com/pixl8/Preside-Documentation/blob/master/docs/02.devguides/01.config/page.md "Improve the docs")

## Introduction

Preside is a Coldbox application. Configuration is performed in the same way as a Coldbox application. A Preside application's root configuration directory is located at `/application/config/` and will contain, at a mininum, a `Config.cfc` file. It may additionally contain `Wirebox.cfc`, `Cachebox.cfc` and `Routes.cfm` files (all standard Coldbox configuration files).

## Config.cfc

Your application's `Config.cfc` should extend Preside's Config and ensure the `super.configure()` method is called before any of your site's configuration is made:

// /application/config/Config.cfc
component extends\="preside.system.config.Config" {

	public void function configure() {
		super.configure();

		// your settings here
	}

	// ...
}

### Coldbox settings

You may override any Coldbox settings in your `Config.cfc`. For a full reference of Coldbox configuration, see: [Coldbox Config CFC Documentation](https://coldbox.ortusbooks.com/getting-started/configuration/coldbox.cfc). However, be sure to check Preside's `/system/config/Config.cfc` for any settings made there and be sure to know what you're doing before changing anything set there!

Info

In Coldbox 4.0, the file was renamed to `Coldbox.cfc`. However, for backward compatibility, we continue to use `Config.cfc`.

### TODO Lots more documentation of Config.cfc!

### TODO Cachebox.cfc

### TODO Wirebox.cfc

### TODO Routes.cfm

## Injecting Environment variables

Environment variables can be made available to Preside in three ways. **In each instance**, the environment variables will be available to you in the struct: `settings.env`. For example, if a variable 'fu=bar' was injected, you would be able to access and use it with:

settings.fu = settings.env.fu;

Info

Prior to 10.11.0, these variables were available to you as `settings.injectedConfig`. This variable will still exist to maintain backward compatibility, but we suggest using `settings.env` from now on.

### Method one: Environment file

As of **10.11.0**, you can create a file named `.env` at the root of your project. Variables are defined as `key=value` pairs on newlines. For example:

syncdb=false
forcessl=true
alloweddomains=www.mysite.com,api.mysite.com

_We suggest that this config file is not commited to your repository. Instead, generated it as part of your build or deploy process to dynamically set environment variables per environment._

### Method two: "Injected Configuration" file

Supply a json file at `/application/config/.injectedConfiguration` that contains any settings that you wish to inject. For example:

{
	  "syncDb"         : false
	, "forceSsl"       : true
	, "allowedDomains" : "www.mysite.com,api.mysite.com"
}

_We suggest that this config file is not commited to your repository. Instead, generated it as part of your build or deploy process to dynamically set environment variables per environment._

### Method three: OS environment vars

Any operating system environment variables that are prefixed with `PRESIDE_` will automatically be available in your `settings.injectedConfig` struct. For example, you may have the following environment vars available to your server/container:

PRESIDE\_syncDb=false
PRESIDE\_forceSsl=true
PRESIDE\_allowedDomains=www.mysite.com,api.mysite.com

These would be available in your application + Config.cfc as (i.e. the `PRESIDE_` prefix is stripped):

settings.env \= {
	  syncDb         \= false
	, forceSsl       \= true
	, allowedDomains \= "www.mysite.com,api.mysite.com"
};
