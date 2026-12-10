# Batch recall

## Feature

Title: Batch recall
Tags: recall, quality, pharma, manufacturing
Description:

Every bar belongs to a production batch. When the quality manager recalls a batch, its bars become unsellable within 5 seconds: the catalog and product page show them as recalled, they are removed from carts with a notice, and the order API rejects any order that still contains them.

```mermaid
sequenceDiagram
    participant QM as Quality manager
    participant API as CocoaTrace API
    participant DB as Database
    participant T as Shopper tablet
    QM->>API: Recall batch B-2207
    API->>DB: Set batch status = recalled
    T->>API: Load catalog / cart
    API-->>T: Bar shown as recalled, removed from cart with notice
    T->>API: Place order containing B-2207
    API-->>T: Rejected: batch recalled
```

**Industry story.** Product recall — pharma and manufacturing, where an affected lot must be stopped everywhere at once.

## Requirements (0)
