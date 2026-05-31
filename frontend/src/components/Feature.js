import React from 'react'
import { Card } from 'react-bootstrap'
import { Link } from 'react-router-dom'

function Feature({ feature }) {
    return (
        <Card className='my-3 p-3 rounded'>
            <Link to={`/feature/${feature.name}`}>
                <Card.Img src={feature.image} />
            </Link>
            <Card.Body>
                <Link to={`/feature/${feature.name}`}>
                    <Card.Title as="div">
                        <strong>{feature.name}</strong>
                    </Card.Title>
                </Link>
            </Card.Body>
        </Card>

    )
}

export default Feature
