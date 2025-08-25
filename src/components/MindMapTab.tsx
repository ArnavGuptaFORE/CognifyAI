'use client'

import { useEffect, useRef } from 'react'
import { LearningSpace, MindMapData } from '@/types'
import { Brain, Loader2 } from 'lucide-react'
import * as d3 from 'd3'

interface MindMapTabProps {
  learningSpace: LearningSpace
  loading: boolean
}

export default function MindMapTab({ learningSpace, loading }: MindMapTabProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (learningSpace.aiContent?.mindMap && svgRef.current) {
      renderMindMap(learningSpace.aiContent.mindMap)
    }
  }, [learningSpace.aiContent?.mindMap])

  const renderMindMap = (mindMapData: MindMapData) => {
    if (!svgRef.current) return

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove()

    const width = 800
    const height = 600
    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height)

    // Create a container group for zooming
    const container = svg.append('g')

    // Add zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 3])
      .on('zoom', (event) => {
        container.attr('transform', event.transform)
      })

    svg.call(zoom)

    // Prepare data
    const nodes = mindMapData.nodes.map(node => ({
      ...node,
      x: node.x || 0,
      y: node.y || 0
    }))

    const links = mindMapData.links.map(link => ({
      source: link.source,
      target: link.target
    }))

    // Create force simulation
    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id((d: any) => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(50))

    // Create links
    const link = container.append('g')
      .selectAll('line')
      .data(links)
      .enter().append('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', 2)

    // Create nodes
    const node = container.append('g')
      .selectAll('g')
      .data(nodes)
      .enter().append('g')
      .call(d3.drag<SVGGElement, any>()
        .on('start', (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart()
          d.fx = d.x
          d.fy = d.y
        })
        .on('drag', (event, d) => {
          d.fx = event.x
          d.fy = event.y
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0)
          d.fx = null
          d.fy = null
        }))

    // Add circles to nodes
    node.append('circle')
      .attr('r', (d: any) => d.level === 0 ? 30 : d.level === 1 ? 25 : 20)
      .attr('fill', (d: any) => {
        if (d.level === 0) return '#8B5CF6' // Purple for main topic
        if (d.level === 1) return '#06B6D4' // Cyan for main branches
        return '#10B981' // Green for sub-topics
      })
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)

    // Add labels to nodes
    node.append('text')
      .text((d: any) => d.label)
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('font-size', (d: any) => d.level === 0 ? '14px' : '12px')
      .attr('font-weight', (d: any) => d.level === 0 ? 'bold' : 'normal')
      .attr('fill', 'black')
      .each(function(d: any) {
        // Wrap long text
        const text = d3.select(this)
        const words = d.label.split(/\s+/)
        if (words.length > 2) {
          text.text('')
          text.append('tspan')
            .attr('x', 0)
            .attr('dy', '-0.2em')
            .text(words.slice(0, 2).join(' '))
          if (words.length > 2) {
            text.append('tspan')
              .attr('x', 0)
              .attr('dy', '1em')
              .text(words.slice(2).join(' '))
          }
        }
      })

    // Update positions on simulation tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y)

      node
        .attr('transform', (d: any) => `translate(${d.x},${d.y})`)
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Generating your concept mind map...</p>
        </div>
      </div>
    )
  }

  if (!learningSpace.aiContent?.mindMap) {
    return (
      <div className="text-center py-12">
        <Brain className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Mind Map Available</h3>
        <p className="text-gray-600">
          AI-generated mind map will appear here once your content is processed.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2 mb-6">
        <Brain className="h-6 w-6 text-purple-600" />
        <h2 className="text-xl font-semibold text-gray-900">Concept Mind Map</h2>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="mb-4 text-sm text-gray-600">
          <p className="mb-2">
            <strong>Interactive Mind Map:</strong> Drag nodes to reorganize, zoom in/out, and explore connections between concepts.
          </p>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-purple-600 rounded-full"></div>
              <span>Main Topic</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-cyan-600 rounded-full"></div>
              <span>Key Concepts</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-600 rounded-full"></div>
              <span>Sub-topics</span>
            </div>
          </div>
        </div>

        <div className="border rounded-lg overflow-hidden bg-gray-50">
          <svg
            ref={svgRef}
            className="w-full"
            style={{ minHeight: '600px' }}
          />
        </div>
      </div>

      {/* Mind Map Controls */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-2">How to use the Mind Map:</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• <strong>Drag nodes:</strong> Click and drag any circle to reposition concepts</li>
          <li>• <strong>Zoom:</strong> Use mouse wheel or trackpad to zoom in/out</li>
          <li>• <strong>Pan:</strong> Click and drag empty space to move around the map</li>
          <li>• <strong>Explore connections:</strong> Follow the lines to understand how concepts relate</li>
        </ul>
      </div>
    </div>
  )
}
