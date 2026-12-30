# Test strategy

Separate pure unit tests, contract tests and live integrations. Record exact service versions and database names. Database cleanup must be confined to disposable, explicitly named test resources. Mobile exports do not replace device tests. Cloud SDK configuration does not prove external-provider connectivity.
